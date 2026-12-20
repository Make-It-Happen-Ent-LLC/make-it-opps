// Routes that are never public marketing surfaces: conversion telemetry must not
// record them from either the client guard or the server endpoint.
const RESTRICTED_PREFIXES = [
  'admin',
  'portal',
  'proposal',
  'api',
  'account',
  'eve',
  'sign-in',
  'sign-up',
  'sign-out',
  'login',
  'signin-with-chatgpt',
  'signout-with-chatgpt',
  'callback',
] as const;

/** True when `path` is a public pathname safe to record as a conversion event. */
export function isPublicAnalyticsPath(path: string): boolean {
  if (!path.startsWith('/')) return false;
  for (const prefix of RESTRICTED_PREFIXES) {
    if (path === `/${prefix}` || path.startsWith(`/${prefix}/`)) return false;
  }
  return true;
}
