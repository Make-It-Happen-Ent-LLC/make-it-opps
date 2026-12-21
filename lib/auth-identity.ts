/**
 * Converts only a provider-verified Neon Auth account into an internal identity.
 * Email alone is not an authentication factor or a durable primary key.
 */
export interface NeonAuthIdentityProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  name?: string | null;
}

export interface VerifiedIdentity {
  providerSubject: string;
  displayName: string;
  email: string;
  fullName: string | null;
}

/** Immutable provider subjects used for staff, portal, and owner binding. */
export function isAuthProviderSubject(subject: string): boolean {
  return /^[A-Za-z0-9_-]{6,128}$/.test(subject);
}

export function verifiedNeonIdentity(
  authenticatedSubject: string | null,
  profile: NeonAuthIdentityProfile | null,
): VerifiedIdentity | null {
  if (!authenticatedSubject || !profile || profile.id !== authenticatedSubject) {
    return null;
  }
  if (!isAuthProviderSubject(authenticatedSubject) || profile.emailVerified !== true) {
    return null;
  }

  const email = profile.email.trim().toLowerCase();
  if (!email || email.length > 200 || !email.includes("@")) {
    return null;
  }

  const fullName = profile.name?.trim() || null;

  return {
    providerSubject: authenticatedSubject,
    displayName: fullName ?? email,
    email,
    fullName,
  };
}

export function isBootstrapOwner(
  identity: VerifiedIdentity | null,
  configuredSubject: string | undefined,
): boolean {
  return Boolean(identity && configuredSubject && identity.providerSubject === configuredSubject.trim());
}
