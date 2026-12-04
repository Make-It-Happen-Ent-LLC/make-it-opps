// Native Next.js only: legacy D1/R2 features must fail closed without Worker bindings.
// The Cloudflare/Vinext build continues using the real cloudflare:workers module.
export const env = Object.freeze({});
