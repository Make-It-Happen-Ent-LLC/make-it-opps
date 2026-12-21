import { getNeonDb } from '@/db/neon';
import { schemaVersion as neonSchemaVersion } from '@/db/neon-schema';
import { emailDeliveryConfigured } from '@/lib/email';
import { neonAuthConfigured } from '@/lib/auth/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { checkNeonStorage, privateStorageProvider } from '@/lib/neon-storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  const checks: Record<string, { status: 'healthy' | 'warning' | 'error'; detail: string }> = {};
  try {

      const versions = await getNeonDb().select().from(neonSchemaVersion).limit(20);
      checks.database = { status: 'healthy', detail: versions.length
        ? `Neon PostgreSQL connected · schema ${versions.map((item) => item.value).join(', ')}`
        : 'Neon PostgreSQL connected · migration marker unavailable' };

  } catch (error) {
    checks.database = { status: 'error', detail: error instanceof Error ? error.message : 'Neon PostgreSQL check failed' };
  }

    const r2 = process.env.DJYS_STORAGE_PROVIDER === 'r2';
    const configured = r2
      ? process.env.DJYS_R2_ACCOUNT_ID && process.env.DJYS_R2_ACCESS_KEY_ID && process.env.DJYS_R2_SECRET_ACCESS_KEY
      : process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_ENDPOINT_URL_S3;
    if (configured) {
      try {
        await checkNeonStorage();
        checks.storage = { status: 'healthy', detail: (privateStorageProvider() === 'r2' ? 'Cloudflare R2' : 'Neon object storage') + ' responded to a private read-only check.' };
      } catch (error) {
        checks.storage = { status: 'error', detail: error instanceof Error ? error.name : 'Neon storage check failed' };
      }
    } else {
      checks.storage = { status: 'warning', detail: r2 ? 'DJ YS R2 is selected but bucket-scoped credentials are missing.' : 'Private object storage is not configured.' };
    }
  checks.rateLimiter = (process.env.RATE_LIMIT_SALT?.length ?? 0) >= 32
    ? { status: 'healthy', detail: 'Public rate limiter secret configured' }
    : { status: 'error', detail: 'RATE_LIMIT_SALT must be at least 32 characters before accepting public inquiries and guest-list submissions.' };
  checks.auth = neonAuthConfigured() && Boolean(process.env.DJYS_BOOTSTRAP_OWNER_SUBJECT)
    ? { status: 'healthy', detail: 'Neon Auth and owner subject configured; verify real identity access in preview.' }
    : { status: 'error', detail: 'Neon Auth or owner subject is not configured.' };
  checks.email = emailDeliveryConfigured()
    ? { status: 'healthy', detail: 'Email adapter configured; delivery still requires an approved live smoke check.' }
    : { status: 'error', detail: 'Neither Resend nor authenticated SMTP delivery is configured.' };
  checks.calendar = process.env.GOOGLE_CALENDAR_WEBHOOK_URL
    ? { status: 'healthy', detail: 'Calendar write-through webhook configured' }
    : { status: 'warning', detail: 'Calendar ICS feed is available; external write-through is not configured' };
  checks.paymentReconciliation = process.env.STRIPE_WEBHOOK_SECRET
    ? { status: 'healthy', detail: 'External payment webhook reconciliation configured' }
    : { status: 'warning', detail: 'Payment collection and reconciliation provider not configured' };
  checks.contracts = process.env.CONTRACT_WEBHOOK_SECRET
    ? { status: 'healthy', detail: 'Contract webhook verification configured' }
    : { status: 'warning', detail: 'Contract provider not configured' };

  const hasError = Object.values(checks).some((check) => check.status === 'error');
  return Response.json({ ok: !hasError, actor: auth.email, checkedAt: new Date().toISOString(), checks }, { status: hasError ? 503 : 200, headers: { 'cache-control': 'no-store' } });
}
