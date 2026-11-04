export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';

const leadStageByProposalStatus: Record<ProposalStatus, string> = {
  draft: 'proposal_drafting',
  sent: 'proposal_sent',
  viewed: 'proposal_viewed',
  accepted: 'contract_pending',
  declined: 'declined',
  expired: 'nurture',
};

export function leadStageForProposalStatus(status: ProposalStatus): string {
  return leadStageByProposalStatus[status];
}

export type SchedulePaymentStatus = 'pending' | 'processing' | 'paid' | 'overdue' | 'waived' | 'refunded';
export type BookingPaymentStatus = 'not_started' | 'deposit_pending' | 'deposit_paid' | 'partial' | 'paid' | 'refunded';

export function reconcileBookingPaymentState(input: {
  totalAmountCents: number;
  depositAmountCents: number;
  schedule: Array<{ amountCents: number; status: string }>;
}): { paymentStatus: BookingPaymentStatus; balanceDueCents: number } {
  const settledAmountCents = input.schedule
    .filter((item) => item.status === 'paid' || item.status === 'waived')
    .reduce((total, item) => total + item.amountCents, 0);
  const balanceDueCents = Math.max(0, input.totalAmountCents - settledAmountCents);
  const allSettled = input.schedule.length > 0 && input.schedule.every((item) => item.status === 'paid' || item.status === 'waived');
  const allRefunded = input.schedule.length > 0 && input.schedule.every((item) => item.status === 'refunded');

  if (allRefunded) return { paymentStatus: 'refunded', balanceDueCents };
  if (allSettled && balanceDueCents === 0) return { paymentStatus: 'paid', balanceDueCents };
  if (settledAmountCents === 0) {
    return {
      paymentStatus: input.depositAmountCents > 0 ? 'deposit_pending' : 'not_started',
      balanceDueCents,
    };
  }
  if (input.depositAmountCents > 0 && settledAmountCents >= input.depositAmountCents) {
    return { paymentStatus: 'deposit_paid', balanceDueCents };
  }
  return { paymentStatus: 'partial', balanceDueCents };
}
