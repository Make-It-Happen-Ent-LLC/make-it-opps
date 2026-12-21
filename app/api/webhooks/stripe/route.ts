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

        return reconcileNeonStripeCheckout(getNeonDb(), {
          eventId: event.id, eventType: event.type, sessionId,
          currency: object.currency, amountTotal: object.amount_total,
        });
    }
    return Response.json({ received: true });
  } catch (error) {
    console.error('Payment webhook processing failed', error);
    return Response.json({ error: 'Payment webhook processing failed.' }, { status: 500 });
  }
}
