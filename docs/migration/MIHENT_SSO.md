# MIHENT-branded DJ YS sign-in

The DJ YS migration includes a responsive **Make It Happen Entertainment** branding shell for the existing Clerk `/sign-in` and `/sign-up` routes, plus a short `/login` redirect. Clerk still owns credentials, OAuth provider selection and the actual login sessions; the verified Clerk subject and staff permission checks remain unchanged. The appearance override does not enable or claim Google OAuth by itself.

## Current verified state — November 4, 2026

- MIHENT organization domain: `makeithappenentllc.com`.
- Public nameservers: `ns-cloud-a1.googledomains.com`, `ns-cloud-a2.googledomains.com`, `ns-cloud-a3.googledomains.com`, `ns-cloud-a4.googledomains.com`.
- No existing CNAME observed for `auth.makeithappenentllc.com`, `login.makeithappenentllc.com`, or `accounts.makeithappenentllc.com`.
- The DJ YS Vercel project only has `dj-ys-sites-migration.vercel.app` attached and has no MIHENT custom login domain.
- The connected Cloudflare account does not manage this domain's zone.
- Clerk sign-in on Preview was demonstrated by a verified account screenshot. Google-specific SSO is not independently verified; the owner authorization binding remains separate.

## Gates before a custom MIHENT hostname or Google SSO can be called live

1. Choose and verify the exact final DJ YS host, for example `djys.makeithappenentllc.com`, without disturbing other MIHENT services. Add it to Vercel for the intended environment and apply the precise DNS verification records Vercel returns at the actual DNS provider.
2. In the corresponding Clerk production instance, configure its intended domain, DNS/SSL, and associated app keys. Do not mix Clerk development keys and production-host callbacks.
3. Enable Google as a Clerk social connection, with an authorized Google OAuth web client and *Clerk-issued callback URI*. Test account creation restrictions and business-staff policies. Docs: https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google
4. If other MIHENT brands should share sign-in sessions across domains, explicitly configure and test Clerk satellite domains rather than assuming a hostname rename creates SSO. Cross-domain sharing can require a paid Clerk tier. Docs: https://clerk.com/docs/guides/dashboard/dns-domains/satellite-domains
5. Preserve role checks: login or matching the MIHENT email domain cannot grant owner privileges. A verified Clerk subject must match `DJYS_BOOTSTRAP_OWNER_SUBJECT` or an active subject-bound Neon staff record.
6. Verify iPhone/Safari and desktop OAuth callback, sign-out, expired sessions, unauthorized roles, account recovery, cross-account isolation and every redirect before any production change.

**Current status:** the branded login code is ready for Vercel Preview, not a live organization-domain SSO configuration. Original Sites production remains unchanged.
