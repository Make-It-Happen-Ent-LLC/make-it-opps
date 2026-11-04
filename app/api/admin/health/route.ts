import { getDb, getFileBucket } from '@/db';
import { schemaVersion } from '@/db/schema';
import { requireAdminApi } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  const checks: Record<string, { status: 'healthy' | 'warning' | 'error'; detail: string }> = {};
  try {
    const db = getDb();
    const versions = await db.select().from(schemaVersion).limit(20);
    checks.database = { status: 'healthy', detail: versions.length ? `D1 connected · schema ${versions.map((item) => item.value).join(', ')}` : 'D1 connected · migrations may still need defaults' };
  } catch (error) {
    checks.database = { status: 'error', detail: error instanceof Error ? error.message : 'D1 check failed' };
  }
  try {
    getFileBucket();
    checks.storage = { status: 'healthy', detail: 'R2 FILES binding is available' };
  } catch (error) {
    checks.storage = { status: 'error', detail: error instanceof Error ? error.message : 'R2 check failed' };
  }
  checks.email = process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL
    ? { status: 'healthy', detail: 'Resend credentials configured' }
    : { status: 'warning', detail: 'Resend credentials not configured' };
  checks.calendar = process.env.GOOGLE_CALENDAR_WEBHOOK_URL
    ? { status: 'healthy', detail: 'Calendar write-through webhook configured' }
    : { status: 'warning', detail: 'Calendar uses D1/ICS only until webhook is configured' };
  checks.paymentReconciliation = process.env.STRIPE_WEBHOOK_SECRET
    ? { status: 'healthy', detail: 'External payment webhook reconciliation configured' }
    : { status: 'warning', detail: 'Payment collection and reconciliation provider not configured' };
  checks.contracts = process.env.CONTRACT_WEBHOOK_SECRET
    ? { status: 'healthy', detail: 'Contract webhook verification configured' }
    : { status: 'warning', detail: 'Contract provider not configured' };

  const hasError = Object.values(checks).some((check) => check.status === 'error');
  return Response.json({ ok: !hasError, actor: auth.email, checkedAt: new Date().toISOString(), checks }, { status: hasError ? 503 : 200, headers: { 'cache-control': 'no-store' } });
}
