# Rooms booking decision assist

`/rooms` links to `/rooms/assist` using `roomAssistHref`. Allowed room IDs are `arena`, `weddings`, `live` and `corporate`. Ignore unknown IDs. The old preview page redirects to the canonical destination and preserves valid room context.

The interface renders a fixed `@json-render` catalog. The parser restricts components and local actions and checks that the category matches the booking link. The visitor chooses whether to open the suggestion and can change it before submitting an inquiry.

`POST /api/rooms/decide` checks origin, JSON content type and bounded choices. Deterministic rules run first. Optional SubQ classification requires `DJYS_BOOKING_DECISIONS=true`, a dedicated `DJYS_SUBQ_API_KEY`, Neon and a `RATE_LIMIT_SALT` of at least 32 characters. It accepts only audience and format cues. The server limits provider calls to four per hour per fingerprint, validates the result and returns a private response. Preserve ordinary booking on ambiguous, unavailable or malformed results.
