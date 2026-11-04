import { eq } from 'drizzle-orm';
import { getDb, getD1Binding } from '@/db';
import { bookings, paymentSchedules } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { reconcileNeonStripeCheckout } from '@/lib/neon-stripe-reconciliation';

const encoder = new TextEncoder();
const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
};

async function verifyStripeSignature(payload: string, signatureHeader: string, secret: string) {
  const parts = signatureHeader.split(',').map((part) => part.split('='));
  const timestamp = parts.find(([key]) => key === 't')?.[1];
  const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value);
  if (!timestamp || !Number.isFinite(Number(timestamp)) || !signatures.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = hex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${payload}`)));
  return signatures.some((candidate) => safeEqual(candidate, expected));
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: 'Stripe webhook is not configured.' }, { status: 503 });
  const payload = await request.text();
  const signature = request.headers.get('stripe-signature') ?? '';
  if (!(await verifyStripeSignature(payload, signature, secret))) return Response.json({ error: 'Invalid signature.' }, { status: 401 });
  try {
    const event = JSON.parse(payload) as { id?: unknown; type?: unknown; data?: { object?: Record<string, unknown> } };
    if (typeof event.id !== 'string' || !event.id || typeof event.type !== 'string') return Response.json({ error: 'Invalid Stripe event.' }, { status: 400 });
    const object = event.data?.object ?? {};
    const sessionId = typeof object.id === 'string' ? object.id : null;
    if (sessionId && ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
      // Checkout can complete while an asynchronous payment is still unpaid.
      if (object.payment_status !== 'paid') return Response.json({ received: true, pending: true });
      if (process.env.DATABASE_URL) {
        return reconcileNeonStripeCheckout(getNeonDb(), {
          eventId: event.id, eventType: event.type, sessionId,
          currency: object.currency, amountTotal: object.amount_total,
        });
      }
      const db = getDb();
      const [payment] = await db.select().from(paymentSchedules).where(eq(paymentSchedules.stripeSessionId, sessionId)).limit(1);
      if (payment) {
        if (object.currency !== 'usd' || !Number.isSafeInteger(object.amount_total) || object.amount_total !== payment.amountCents) {
          return Response.json({ error: 'Payment amount or currency does not match the saved schedule.' }, { status: 409 });
        }
        if (['refunded', 'waived'].includes(payment.status)) return Response.json({ error: 'This payment requires manual reconciliation.' }, { status: 409 });
        const [booking] = await db.select().from(bookings).where(eq(bookings.id, payment.bookingId)).limit(1);
        if (!booking) return Response.json({ error: 'Booking not found for reconciled payment.' }, { status: 409 });
        const binding = getD1Binding();
        const reconciledAt = new Date().toISOString();
        const settled = `(SELECT COALESCE(SUM(amount_cents), 0) FROM payment_schedules WHERE booking_id = bookings.id AND status IN ('paid', 'waived'))`;
        await binding.batch([
          binding.prepare(`UPDATE payment_schedules SET status = 'paid', paid_at = COALESCE(paid_at, ?), updated_at = ?
            WHERE id = ? AND status NOT IN ('paid', 'refunded', 'waived')
              AND NOT EXISTS (SELECT 1 FROM audit_events WHERE actor_email = 'stripe-webhook' AND json_extract(data_json, '$.stripeEventId') = ?)
            RETURNING id`).bind(reconciledAt, reconciledAt, payment.id, event.id),
          binding.prepare(`UPDATE bookings SET balance_due_cents = MAX(0, total_amount_cents - ${settled}),
            payment_status = CASE
              WHEN ${settled} >= total_amount_cents AND NOT EXISTS (SELECT 1 FROM payment_schedules WHERE booking_id = bookings.id AND status NOT IN ('paid', 'waived')) THEN 'paid'
              WHEN ${settled} = 0 THEN CASE WHEN deposit_amount_cents > 0 THEN 'deposit_pending' ELSE 'not_started' END
              WHEN deposit_amount_cents > 0 AND ${settled} >= deposit_amount_cents THEN 'deposit_paid'
              ELSE 'partial' END,
            updated_at = ? WHERE id = ? AND changes() = 1`).bind(reconciledAt, payment.bookingId),
          binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json)
            SELECT 'stripe-webhook', ?, 'payment', ?, ? WHERE changes() = 1`).bind(event.type, String(payment.id), JSON.stringify({ stripeEventId: event.id })),
        ]);
      }
    }
    return Response.json({ received: true });
  } catch (error) {
    console.error('Payment webhook processing failed', error);
    return Response.json({ error: 'Payment webhook processing failed.' }, { status: 500 });
  }
}
