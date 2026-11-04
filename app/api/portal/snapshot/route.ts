import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getPortalCapabilities } from '@/lib/authorization';
import { getPortalSnapshot } from '@/lib/portal-data';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  try {
    const selected = new URL(request.url).searchParams.get('clientGroupId');
    if (selected !== null && (!Number.isSafeInteger(Number(selected)) || Number(selected) <= 0)) return Response.json({ error: 'Invalid client group.' }, { status: 400 });
    const snapshot = await getPortalSnapshot(user, selected === null ? undefined : Number(selected));
    if (!snapshot) return Response.json({ error: 'No active portal invitation was found for this email.' }, { status: 404 });
    const capabilities = getPortalCapabilities(snapshot.user.role);
    if (!capabilities.length) return Response.json({ error: 'This portal role is not supported.' }, { status: 403 });
    return Response.json({ snapshot, capabilities });
  } catch (error) {
    console.error('Portal snapshot unavailable', error);
    return Response.json({ error: 'The portal could not reach its data store.' }, { status: 503 });
  }
}
