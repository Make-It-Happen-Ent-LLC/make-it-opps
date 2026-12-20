import type { ChatGPTUser } from '@/app/chatgpt-auth';
import { getNeonDb } from '@/db/neon';
import { getNeonPortalMembership, getNeonPortalSnapshot } from './neon-portal-data';

export type { PortalSnapshot } from './neon-portal-data';

export function getPortalMembership(user: ChatGPTUser, clientGroupId?: number) {
  return getNeonPortalMembership(getNeonDb(), user, clientGroupId);
}

export function getPortalSnapshot(user: ChatGPTUser, clientGroupId?: number) {
  return getNeonPortalSnapshot(getNeonDb(), user, clientGroupId);
}
