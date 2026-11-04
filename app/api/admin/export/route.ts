import { getAdminSnapshot } from '@/lib/admin-data';
import { requireAdminApi } from '@/lib/admin-auth';
import { canExportAdminKind, isAdminExportKind, projectAdminSnapshot } from '@/lib/authorization';
import type { AdminSnapshot } from '@/lib/domain';

const csvCell = (value: unknown) => {
  const raw = String(value ?? '');
  const safe = /^[\s\uFEFF]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
};

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;
  const requestedKind = new URL(request.url).searchParams.get('kind') ?? 'leads';
  if (!isAdminExportKind(requestedKind)) {
    return Response.json({ error: 'Unsupported export kind.' }, { status: 400 });
  }
  if (!canExportAdminKind(auth.role, requestedKind)) {
    return Response.json({ error: 'This staff role cannot export that data.' }, { status: 403 });
  }

  let snapshot: AdminSnapshot;
  try {
    snapshot = projectAdminSnapshot(await getAdminSnapshot(), auth.role);
  } catch (error) {
    console.error('Admin export unavailable', error);
    return Response.json({ error: 'The export could not reach its data store.' }, { status: 503 });
  }
  const kind = requestedKind;

  let rows: Array<Record<string, unknown>>;
  switch (kind) {
    case 'bookings': rows = snapshot.bookings; break;
    case 'payments': rows = snapshot.payments; break;
    case 'events': rows = snapshot.events; break;
    case 'clients': rows = snapshot.clients; break;
    case 'guest-list': rows = snapshot.guestList; break;
    case 'audit': rows = snapshot.audit; break;
    case 'team': rows = snapshot.team; break;
    case 'leads': rows = snapshot.leads; break;
  }
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const csv = [headers.map(csvCell).join(','), ...rows.map((row) => headers.map((key) => csvCell(row[key])).join(','))].join('\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="djys-${kind}.csv"`, 'cache-control': 'no-store' } });
}
