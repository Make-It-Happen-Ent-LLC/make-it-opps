import { eq } from "drizzle-orm";
import type { getNeonDb } from "../db/neon.ts";
import { auditEvents, bookings, paymentSchedules } from "../db/neon-schema.ts";
import { reconcileBookingPaymentState } from "./workflow-integrity.ts";

type CheckoutEvent = {
  eventId: string;
  eventType: string;
  sessionId: string;
  amountTotal: unknown;
  currency: unknown;
};

export async function reconcileNeonStripeCheckout(
  db: ReturnType<typeof getNeonDb>,
  event: CheckoutEvent,
): Promise<Response> {
  try {
    return await db.transaction(async (tx) => {
      const [payment] = await tx.select().from(paymentSchedules)
        .where(eq(paymentSchedules.stripeSessionId, event.sessionId))
        .for("update").limit(1);
      if (!payment) return Response.json({ received: true, ignored: true });

      if (event.currency !== "usd" || !Number.isSafeInteger(event.amountTotal) ||
        event.amountTotal !== payment.amountCents) {
        return Response.json({ error: "Payment amount or currency does not match the saved schedule." }, { status: 409 });
      }
      if (["refunded", "waived"].includes(payment.status)) {
        return Response.json({ error: "This payment requires manual reconciliation." }, { status: 409 });
      }
      if (payment.status === "paid") return Response.json({ received: true, duplicate: true });

      const [booking] = await tx.select().from(bookings)
        .where(eq(bookings.id, payment.bookingId)).for("update").limit(1);
      if (!booking) return Response.json({ error: "Booking not found for reconciled payment." }, { status: 409 });

      const at = new Date().toISOString();
      const schedule = await tx.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId, booking.id));
      const projected = schedule.map((row) => row.id === payment.id
        ? { ...row, status: "paid" } : row);
      const { paymentStatus, balanceDueCents } = reconcileBookingPaymentState({
        totalAmountCents: booking.totalAmountCents,
        depositAmountCents: booking.depositAmountCents,
        schedule: projected,
      });
      await tx.update(paymentSchedules).set({
        status: "paid", paidAt: payment.paidAt ?? at, updatedAt: at,
      }).where(eq(paymentSchedules.id, payment.id));
      await tx.update(bookings).set({
        balanceDueCents, paymentStatus, updatedAt: at,
      }).where(eq(bookings.id, booking.id));
      await tx.insert(auditEvents).values({
        actorEmail: "stripe-webhook", action: event.eventType,
        entityType: "payment", entityId: String(payment.id),
        dataJson: JSON.stringify({
          stripeEventId: event.eventId,
          submissionKey: event.eventId,
          stripeSessionId: event.sessionId,
        }),
      });
      return Response.json({ received: true, reconciled: true });
    });
  } catch (error) {
    console.error("Neon Stripe payment reconciliation failed", error);
    return Response.json({ error: "Payment webhook processing failed." }, { status: 500 });
  }
}
