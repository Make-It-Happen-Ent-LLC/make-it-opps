import { getDb, getFileBucket } from '@/db';
import { schemaVersion } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { schemaVersion as neonSchemaVersion } from '@/db/neon-schema';
import { requireAdminApi } from '@/lib/admin-auth';
import { checkNeonStorage, privateStorageProvider } from '@/lib/neon-storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  const checks: Record<string, { status: 'healthy' | 'warning' | 'error'; detail: string }> = {};
  try {
    if (process.env.DATABASE_URL) {
      const versions = await getNeonDb().select().from(neonSchemaVersion).limit(20);
      checks.database = { status: 'healthy', detail: versions.length
        ? `Neon PostgreSQL connected · schema ${versions.map((item) => item.value).join(', ')}`
        : 'Neon PostgreSQL connected · migration marker unavailable' };
    } else {
      const versions = await getDb().select().from(schemaVersion).limit(20);
      checks.database = { status: 'healthy', detail: versions.length ? `D1 connected · schema ${versions.map((item) => item.value).join(', ')}` : 'D1 connected · migrations may still need defaults' };
    }
  } catch (error) {
    checks.database = { status: 'error', detail: error instanceof Error ? error.message : 'D1 check failed' };
  }
  if (process.env.DATABASE_URL) {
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
  } else {
    try {
      getFileBucket();
      checks.storage = { status: 'healthy', detail: 'R2 FILES binding is available' };
    } catch (error) {
      checks.storage = { status: 'error', detail: error instanceof Error ? error.message : 'R2 check failed' };
    }
  }
  checks.email = process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL
    ? { status: 'healthy', detail: 'Resend credentials configured' }
    : { status: 'warning', detail: 'Resend credentials not configured' };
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
