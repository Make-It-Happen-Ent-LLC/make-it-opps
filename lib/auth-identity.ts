/**
 * Converts only a provider-verified Clerk account into an internal identity.
 * Email alone is not an authentication factor or a durable primary key.
 */
export interface ClerkIdentityProfile {
  id: string;
  primaryEmailAddressId: string | null;
  emailAddresses: ReadonlyArray<{
    id: string;
    emailAddress: string;
    verification?: { status: string } | null;
  }>;
  firstName?: string | null;
  lastName?: string | null;
}

export interface VerifiedIdentity {
  providerSubject: string;
  displayName: string;
  email: string;
  fullName: string | null;
}

export function verifiedClerkIdentity(
  authenticatedSubject: string | null,
  profile: ClerkIdentityProfile | null,
): VerifiedIdentity | null {
  if (!authenticatedSubject || !profile || profile.id !== authenticatedSubject) {
    return null;
  }

  const primary = profile.emailAddresses.find(
    (candidate) => candidate.id === profile.primaryEmailAddressId,
  );
  if (!primary || primary.verification?.status !== "verified") {
    return null;
  }

  const email = primary.emailAddress.trim().toLowerCase();
  if (!email || email.length > 200 || !email.includes("@")) {
    return null;
  }

  const fullName = [profile.firstName?.trim(), profile.lastName?.trim()]
    .filter(Boolean)
    .join(" ") || null;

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
