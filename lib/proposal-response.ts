export type ContractHandoffStatus = 'not_configured' | 'delivered' | 'failed';

export type ContractHandoffResult = {
  status: ContractHandoffStatus;
  httpStatus?: number;
};

type ContractHandoffFetcher = (
  url: string,
  init: RequestInit,
) => Promise<{ ok: boolean; status: number }>;

export async function requestContractHandoff(input: {
  url?: string;
  secret?: string;
  proposalId: number;
  leadId: number | null;
  totalAmountCents: number;
}, fetcher: ContractHandoffFetcher = fetch): Promise<ContractHandoffResult> {
  if (!input.url) return { status: 'not_configured' };

  try {
    const response = await fetcher(input.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(input.secret ? { authorization: `Bearer ${input.secret}` } : {}),
      },
      body: JSON.stringify({
        action: 'create_contract',
        proposalId: input.proposalId,
        leadId: input.leadId,
        totalAmountCents: input.totalAmountCents,
      }),
    });

    return response.ok
      ? { status: 'delivered', httpStatus: response.status }
      : { status: 'failed', httpStatus: response.status };
  } catch {
    return { status: 'failed' };
  }
}

export function proposalResponseMessage(
  status: 'accepted' | 'declined',
  handoffStatus: ContractHandoffStatus | 'not_applicable',
): string {
  if (status === 'declined') return 'Proposal declined and recorded. No further action is required.';
  if (handoffStatus === 'delivered') return 'Proposal accepted and recorded. Contract preparation has been requested.';
  if (handoffStatus === 'failed') return 'Proposal accepted and recorded. Contract preparation needs manual follow-up from the DJ YS team.';
  return 'Proposal accepted and recorded. The DJ YS team will review the next contract and deposit steps.';
}
