# Feature matrix

| Surface | Entry point | Expected result and boundary |
| --- | --- | --- |
| CinemaHome | `/` | A reel and booking path on every branch |
| Editorial destinations | `/weddings`, `/corporate-events`, `/sports`, `/live`, `/music`, `/about`, `/make-it-happen` | Seven direct destinations with public navigation |
| RoomsBookingAssist | `/rooms`, `/rooms/assist` | Catalog-validated choices with a manual path |
| CompactPublicInquiry | `/booking`, `/api/inquiries` | Valid event context, rate limits and replay-safe persistence |
| Field Notes | `/blog`, `/blog/[slug]` | Categorized public posts and private preview samples |
| Proposals and shows | `/proposal/[token]`, `/live/[id]` | Token-scoped proposal or public show and guest-list flow |
| Command Center | `/admin`, `/admin/[view]` | 14 views, Clerk subject and staff capabilities |
| Live inquiries | `/admin/realtime` | Sealed read of up to 50 leads with sales access |
| Site editor | `/admin/site-editor` | Owner-only edits and history |
| Lead Finder | `/admin/lead-finder` | Authorized Firecrawl business discovery |
| Client Portal | `/portal` | Eight tabs filtered by membership, booking and finance permissions |
| Private files | `/api/files/download`, `/api/admin/assets` | Authorized server-side streaming over S3 HTTPS |
| Customer and operations Eve | `/eve`, `/admin/eve` | Optional, separate sessions and tool sets of three and four |

See [the product contract](../SPEC.md) for the view and tab lists. This inventory describes application behavior. Provider readiness requires separate evidence.
