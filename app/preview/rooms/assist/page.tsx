import { permanentRedirect } from 'next/navigation';
export default async function LegacyAssist({ searchParams }: { searchParams: Promise<{ room?: string | string[] }> }) { const { room } = await searchParams; const query = typeof room === 'string' ? '?' + new URLSearchParams({ room }) : ''; permanentRedirect('/rooms/assist' + query); }
