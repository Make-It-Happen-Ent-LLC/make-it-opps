const unconfirmed = 'We could not confirm receipt of your request. Please retry with the same details.';

export async function readInquiryReceipt(response: Response): Promise<{ leadId: number; message?: string }> {
  const value: unknown = await response.json().catch(() => null);
  const result = typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
  if (!response.ok) {
    throw new Error(typeof result?.error === 'string' && result.error.trim() ? result.error : 'The request could not be saved. Please try again.');
  }
  const leadId = result?.leadId;
  if (result?.ok !== true || typeof leadId !== 'number' || !Number.isSafeInteger(leadId) || leadId <= 0) throw new Error(unconfirmed);
  return { leadId, ...(typeof result.message === 'string' && result.message.trim() ? { message:result.message } : {}) };
}
