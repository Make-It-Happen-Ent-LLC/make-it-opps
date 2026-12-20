# Product specification

The public site renders `CinemaHome` at `/` and dedicated editorial destinations at `/weddings`, `/corporate-events`, `/sports`, `/live`, `/music`, `/about`, and `/make-it-happen`. `/booking` uses `CompactPublicInquiry`; `/blog` organizes Field Notes by category. Draft sample notes are private-preview only. `/rooms/assist` uses a catalog-locked `@json-render/react` booking assistant; inquiries and assistant output do not promise availability or binding prices.

Clerk identifies a verified user by immutable subject. The operator Command Center has 14 views: overview, calendar, leads, reports, team, bookings, proposals, clients, portal operations, live and guest list, assets, claims and content, automations, and settings. Additional tools are `/admin/realtime`, `/admin/site-editor`, and `/admin/lead-finder` (Firecrawl).

The client portal has eight tabs: overview, questionnaire, timeline, music, vendors, payments, documents, and messages. Client membership is subject-bound; planners and non-finance staff cannot receive financial information or financial documents. Private files are served only after server authorization.

Two isolated Eve agents provide a customer concierge and staff operations tools, with explicit tool allowlists, session ownership and approval gates. Compilation does not establish live provider access. See [Eve agents](docs/EVE_AGENTS.md), [feature matrix](docs/FEATURE_MATRIX.md), and [security](docs/SECURITY_AND_PRIVACY.md).
