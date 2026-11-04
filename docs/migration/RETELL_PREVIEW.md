# DJ YS Concierge: preview-only Retell handoff (Bot 2)

Owner: Bot 2. Branch: `feature/djys-retell-preview`.
Bot 1 owns funnel and booking form in `feature/djys-funnel-front-door`. No Bot 1 files modified.

## Architecture / boundary

- Retell is an **optional managed customer-facing chat and voice assistant**, not the CRM or identity provider.
- Clerk owns customer and staff identity. Neon and the existing `/api/inquiries` own booking inquiry writes.
- Eve customer and operations agents remain installed but **disabled**. OmniRoute activation is separate.
- This PR creates a standalone importable `RetellPreviewWidget` and internal QA route at `/retell-preview`. It intentionally does **not** embed the agent in the home or funnel page; Bot 1 may integrate it after review and merge.
- Widget uses Retell's supported public-key direct-from-browser integration; **no server Retell API key, unrestricted CRM tool, admin action, or separate lead writer**.
- Concierge leads visitors to the existing `/booking` form; direct Retell tool writes must not be enabled until a separate minimal endpoint is built, authorized, rate-limited, and verified end-to-end.
- Chat histories are stored in browser localStorage by the vendor widget. Ensure privacy disclosure and test session isolation in a clean browser before any broader exposure.

## Preview-only environment

Set the following **only in Vercel Preview** (and restrict public keys to the exact preview site origins in Retell). Never add credentials to Git.

- `DJYS_RETELL_PREVIEW_ENABLED=true` only when ready for real QA.
- `DJYS_RETELL_PUBLIC_KEY=key_...` and `DJYS_RETELL_CHAT_AGENT_ID=agent_...` for chat.
- `DJYS_RETELL_VOICE_PUBLIC_KEY=key_...` and `DJYS_RETELL_VOICE_AGENT_ID=agent_...` for optional voice.
- No Retell secret API key required by this widget.
- Production environment **always denies** the widget and QA route, even if accidentally configured.

The preview must have a real Retell chat agent for text; a distinct voice agent is needed for web voice. A voice-only agent creation is not proof of chat availability.

## QA / release gates

1. Validate preview deployment and SSO protection; production route must return 404.
2. Confirm widget is absent with toggle off or missing keys.
3. Confirm vendor public keys are origin-scoped, not unrestricted; verify no secret key or full CRM token appears in the browser.
4. Verify customer questions and qualifying fields against approved public facts; no invented availability/pricing.
5. Verify wedding/corporate booking handoff to the real form, attribution and correctly persisted Neon inquiry; do not infer submission from chat alone.
6. Verify two independent browser sessions cannot access each other's transcripts, credentials or CRM data; test Retell's localStorage persistence on shared devices.
7. Verify contact consent, rate limits, privacy notice, accessibility and mobile UX.
8. Keep PR #4 unmerged and production **NO-GO** pending owner authentication, data migration, access/session isolation, and end-to-end verification.

Source: https://docs.retellai.com/deploy/chat-widget

## Protected internal QA page

The `/retell-preview` page now requires two independent checks before any Retell widget configuration is rendered: the production environment must be rejected with a 404, and a server-verified Clerk identity must have a current DJ YS owner/staff role through `requireAdminPage`. A visitor with access only to Vercel Deployment Protection does **not** qualify for the Retell preview. Logged-out users are redirected to sign-in, and authenticated non-staff users go to `/unauthorized`.

This is an internal preview access gate, **not** proof of customer or voice-agent transcript isolation. Keep `DJYS_RETELL_PREVIEW_ENABLED` disabled until exact-origin public keys, provider sessions, authorized staff access, privacy UX and two-session isolation E2E have been verified on the protected preview. Do not disable Vercel protection; do not enable Retell in production on the strength of this source check.
