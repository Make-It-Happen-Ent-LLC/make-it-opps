/**
 * Request-proxy (middleware) composition, kept free of framework imports so it is unit-testable.
 * Public routes never depend on Clerk: they pass through untouched when Clerk is unconfigured,
 * misconfigured, or throws. Only /admin and /portal are protected here; data access is also
 * enforced server-side by `getChatGPTUser()`.
 */
export const PROTECTED_ROUTE_PATTERNS = ["/admin(.*)", "/portal(.*)"];

export function clerkKeysUsable(env: Record<string, string | undefined>): boolean {
  return /^pk_(test|live)_.{8,}/.test(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "") && /^sk_(test|live)_.{8,}/.test(env.CLERK_SECRET_KEY ?? "");
}

type Handler = (req: any, event?: any) => any;

export interface ProxyDeps {
  env: Record<string, string | undefined>;
  clerkMiddleware: (fn: (auth: any, req: any) => any) => Handler;
  createRouteMatcher: (patterns: string[]) => (req: any) => boolean;
  next: () => any;
  unavailable: () => any;
}

export function createProxy(deps: ProxyDeps): Handler {
  const isProtected = deps.createRouteMatcher(PROTECTED_ROUTE_PATTERNS);
  if (!clerkKeysUsable(deps.env)) {
    // Keys missing/malformed: public pages stay up; protected areas fail closed.
    return (req) => (isProtected(req) ? deps.unavailable() : deps.next());
  }
  const clerk = deps.clerkMiddleware(async (auth, req) => {
    if (isProtected(req)) await auth.protect();
  });
  return async (req, event) => {
    if (!isProtected(req)) {
      try {
        return await clerk(req, event);
      } catch (error) {
        console.error("Clerk middleware failed on a public route; passing through.", error);
        return deps.next();
      }
    }
    return clerk(req, event);
  };
}
