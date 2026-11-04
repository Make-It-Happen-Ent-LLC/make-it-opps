import { getAdminSnapshot } from '@/lib/admin-data';
import { requireAdminApi } from '@/lib/admin-auth';
import { getStaffCapabilities, projectAdminSnapshot } from '@/lib/authorization';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  try {
    const capabilities = getStaffCapabilities(auth.role);
    if (!capabilities.length) {
      return Response.json({ error: 'This staff role has no Command Center permissions.' }, { status: 403 });
    }
    const snapshot = projectAdminSnapshot(await getAdminSnapshot(), auth.role);
    return Response.json({ user: { ...auth, capabilities }, snapshot });
  } catch (error) {
    console.error('Admin snapshot unavailable', error);
    return Response.json({ error: 'The operating dashboard could not reach its data store.' }, { status: 503 });
  }
}
