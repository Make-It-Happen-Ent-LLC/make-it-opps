export type EmailResult =
  | { status: 'disabled' }
  | { status: 'sent' }
  | { status: 'failed'; error: string };

type OutboundMessage = {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
};

/** Resend is primary; an authenticated SMTP relay (e.g. Google Workspace) is the approved fallback. */
export function emailDeliveryConfigured(): boolean {
  const resend = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
  const smtp = Boolean(process.env.SMTP_HOST && (process.env.SMTP_FROM || process.env.RESEND_FROM_EMAIL) && (process.env.SMTP_USER ? process.env.SMTP_PASSWORD : true));
  return resend || smtp;
}

async function sendWithSmtp(message: OutboundMessage): Promise<EmailResult> {
  const host = process.env.SMTP_HOST;
  const from = process.env.SMTP_FROM || process.env.RESEND_FROM_EMAIL;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!host || !from || (user && !pass)) return { status: 'disabled' };

  try {
    const nodemailer = (await import('nodemailer')).default;
    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      requireTLS: true,
      disableFileAccess: true,
      disableUrlAccess: true,
      ...(user && pass ? { auth: { user, pass } } : {}),
    });
    await transporter.sendMail({
      from,
      to: message.to.join(', '),
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
    });
    return { status: 'sent' };
  } catch (error) {
    return {
      status: 'failed',
      error: error instanceof Error ? error.message : 'Email delivery failed.',
    };
  }
}

async function sendEmail(message: OutboundMessage): Promise<EmailResult> {
  if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) return sendWithResend(message);
  return sendWithSmtp(message);
}

async function sendWithResend(message: OutboundMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { status: 'disabled' };

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: message.to,
        reply_to: message.replyTo,
        subject: message.subject,
        text: message.text,
      }),
    });
    if (!response.ok) return { status: 'failed', error: `Resend returned ${response.status}.` };
    return { status: 'sent' };
  } catch (error) {
    return {
      status: 'failed',
      error: error instanceof Error ? error.message : 'Email delivery failed.',
    };
  }
}

export async function sendInquiryNotification(input: {
  leadId: number;
  name: string;
  email: string;
  eventType: string;
  eventDate: string | null;
  venue: string | null;
  message: string | null;
  phone?: string | null; company?: string | null; city?: string | null; guestCount?: number | null; budgetRange?: string | null; sourcePage?: string;
}): Promise<EmailResult> {
  const internalRecipient = process.env.INQUIRY_NOTIFICATION_EMAIL;
  if (!emailDeliveryConfigured() || !internalRecipient) {
    return { status: 'disabled' };
  }

  const safeDate = input.eventDate ?? 'Date not supplied';
  const safeVenue = input.venue ?? 'Venue not supplied';
  const internal = await sendEmail({
    to: [internalRecipient],
    replyTo: input.email,
    subject: `New ${input.eventType} inquiry${input.eventDate ? ` / ${input.eventDate}` : ""} — ${input.name}`,
    text: [
      `New DJ YS inquiry #${input.leadId}`,
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Event: ${input.eventType}`,
      `Date: ${safeDate}`,
      `Venue: ${safeVenue}`,
      `Phone: ${input.phone ?? "Not supplied"}`,
      `Company: ${input.company ?? "Not supplied"}`,
      `City: ${input.city ?? "Not supplied"}`,
      `Guests: ${input.guestCount ?? "Not supplied"}`,
      `Budget: ${input.budgetRange ?? "Not supplied"}`,
      `Source page: ${input.sourcePage ?? "Not supplied"}`,
      `Message: ${input.message ?? 'No additional message'}`,
    ].join('\n'),
  });
  if (internal.status === 'failed') return internal;

  const receipt = await sendEmail({
    to: [input.email],
    replyTo: internalRecipient,
    subject: 'DJ YS received your event request',
    text: [
      `Hi ${input.name},`,
      '',
      `Your ${input.eventType.toLowerCase()} request is in the DJ YS review queue.`,
      `Requested date: ${safeDate}`,
      `Venue: ${safeVenue}`,
      '',
      'A date, scope, and price are confirmed only after the team reviews the details and responds directly.',
      '',
      `Reference: inquiry #${input.leadId}`,
      '',
      'DJ YS / Make It Happen Entertainment',
    ].join('\n'),
  });
  return receipt.status === 'disabled' ? internal : receipt;
}

export async function sendPortalInvite(input: {
  email: string;
  role: string;
  clientName: string;
  portalUrl: string;
}): Promise<EmailResult> {
  return sendEmail({
    to: [input.email],
    subject: `Your DJ YS planning portal — ${input.clientName}`,
    text: [
      `You have been invited to the DJ YS planning portal as ${input.role}.`,
      '',
      `Event: ${input.clientName}`,
      `Open portal: ${input.portalUrl}`,
      '',
      'Sign in with the same email address that received this invitation.',
    ].join('\n'),
  });
}
