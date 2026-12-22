import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  children,
  mode,
}: {
  children: ReactNode;
  mode: "sign-in" | "sign-up" | "verify-email";
}) {
  return (
    <main className="djys-auth-page">
      <div className="djys-auth-layout">
        <aside className="djys-auth-intro" aria-label="DJ YS account">
          <div className="djys-auth-wordmark">
            <Link href="/" aria-label="DJ YS home" className="djys-auth-logo">
              DJ <span>YS</span>
            </Link>
            <span className="djys-auth-wordmark-rule" aria-hidden="true" />
            <span className="djys-auth-parent">MAKE IT HAPPEN ENTERTAINMENT</span>
          </div>
          <div className="djys-auth-hero">
            <p className="djys-auth-eyebrow">DJ YS / SECURE ACCESS</p>
            <h1>
              Make every<br />
              <em>moment</em> count.
            </h1>
            <p>
              One place to manage event details, planning, and the work that
              moves every show forward.
            </p>
          </div>
          <div className="djys-auth-hero-bottom">
            <span className="djys-auth-line" aria-hidden="true" />
            <p>CURATED EXPERIENCES. CONFIDENTIAL PLANNING.</p>
          </div>
        </aside>
        <section className="djys-auth-panel" aria-labelledby="djys-auth-panel-heading">
          <header className="djys-auth-mobile-heading">
            <Link href="/" className="djys-auth-logo" aria-label="DJ YS home">
              DJ <span>YS</span>
            </Link>
            <span>BY MAKE IT HAPPEN ENTERTAINMENT</span>
          </header>
          <div className="djys-auth-panel-content">
            <div className="djys-auth-panel-intro">
              <span className="djys-auth-panel-mark" aria-hidden="true">✦</span>
              <p className="djys-auth-eyebrow">YOUR DJ YS ACCOUNT</p>
              <h2 id="djys-auth-panel-heading">
                {mode === "sign-in" ? "Welcome back." : mode === "verify-email" ? "Verify your email." : "Get connected."}
              </h2>
              <p>
                {mode === "sign-in"
                  ? "Sign in securely to continue to your workspace."
                  : mode === "verify-email"
                    ? "Enter the code sent to your email before signing in."
                    : "Create your DJ YS account to start planning."}
              </p>
            </div>
            <div className="djys-auth-form-slot">
              {children}
            </div>
            <p className="djys-auth-assurance">
              Account access is protected by Neon Auth. Staff and client permissions
              are assigned separately.
            </p>
          </div>
          <footer className="djys-auth-footer">
            <Link href="/">Back to DJ YS</Link>
            <span>© DJ YS · Make It Happen Entertainment</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
