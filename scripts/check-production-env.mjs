// Required deployment configuration without printing credential values.
export function missingProductionConfig(env) {
  const present = (key) => Boolean(env[key]?.trim());
  const lengthAtLeast = (key, count) => (env[key]?.trim().length ?? 0) >= count;
  const httpsOrigin = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
    } catch { return false; }
  };
  const issues = [];
  for (const key of ["DATABASE_URL","NEON_AUTH_BASE_URL","DJYS_BOOTSTRAP_OWNER_SUBJECT"]) {
    if (!present(key)) issues.push(key);
  }
  for (const key of ["RATE_LIMIT_SALT","NEON_AUTH_COOKIE_SECRET"]) {
    if (!lengthAtLeast(key,32)) issues.push(key + " (minimum 32 characters)");
  }
  if (!httpsOrigin(env.PUBLIC_SITE_URL)) issues.push("PUBLIC_SITE_URL (canonical HTTPS origin)");
  if (!(present("RESEND_API_KEY") && present("RESEND_FROM_EMAIL")) &&
      !(present("SMTP_HOST") && present("SMTP_USER") && present("SMTP_PASSWORD") && (present("SMTP_FROM") || present("RESEND_FROM_EMAIL")))) {
    issues.push("Email delivery (Resend or authenticated SMTP)");
  }
  return issues;
}

if (process.env.VERCEL_ENV === "production") {
  const issues = missingProductionConfig(process.env);
  if (issues.length) {
    console.error("Production build refused: missing or invalid configuration: " + issues.join("; "));
    process.exitCode=1;
  } else console.log("Production configuration presence checks passed.");
}
