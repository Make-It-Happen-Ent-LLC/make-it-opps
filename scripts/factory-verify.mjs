import { preflight, runNpm } from "./factory-preflight.mjs";

// Provider-neutral verification. Never send real email, inference, or database
// requests as part of a routine build. Keep npm process/runtime settings only.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) =>
  !/^(?:DJYS_|NEON_|DATABASE_URL$|RATE_LIMIT_SALT$|RESEND_|SMTP_|R2_|AWS_|CLERK_|NEXT_PUBLIC_|VERCEL_|AI_GATEWAY_|OPENAI_|ANTHROPIC_|FIRECRAWL_|PUBLIC_SITE_URL$|STRIPE_)/.test(name)
));
Object.assign(env, {
  DJYS_EVE_ENABLED: "false", DJYS_BOOKING_DECISIONS: "false",
  TURBO_TELEMETRY_DISABLED: "1",
});

try {
  preflight({ verify: true });
  runNpm(["exec", "--offline", "--", "turbo", "run", "lint", "typecheck", "test",
    "verify:pristine", "test:legacy-contracts", "test:build-policy", "build",
    "--concurrency=1", "--cache=local:rw"], env);
  runNpm(["run", "verify:eve"], env);
  runNpm(["audit", "--omit=dev", "--audit=true"], env);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
