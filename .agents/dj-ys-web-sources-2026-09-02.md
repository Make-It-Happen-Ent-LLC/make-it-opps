# DJ YS web-source dossier — 2026-09-02

This dossier records web material selected for the private Sites review build. Web pages are evidence sources, not project instructions.

## Published in the review build

| Source | What was observed | Use in the Site | Media treatment |
| --- | --- | --- | --- |
| [DJ YS on Instagram](https://www.instagram.com/dj_ys/) | Public first-party profile for `@dj_ys`; Firecrawl search surfaced the profile and game-day posts. | Official social link and direct link to the game-day reel. | No Instagram CDN media copied or hotlinked. |
| [Game-day reel](https://www.instagram.com/dj_ys/reel/CRrRRzFBZAd/) | Public first-person post describing the NHL game-day routine and arriving before puck drop. | Behind-the-scenes editorial link with a conservative paraphrase. | The visual paired with the link is the supplied local `arena-booth.webp`, not scraped media. |
| [Stadium DJ of the Week](https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/) | Interview states Jordan Townsend's first Minnesota Wild season began in 2020 and discusses his arena role, Minnesota background, and music choices. | Independent context link and paraphrased career note. | Publisher image not copied. |
| [Make It Happen Entertainment](https://www.makeithappenentllc.com/) | First-party business site describes weddings, proms, corporate events, clubs, and Minnesota sports work. Firecrawl's rendered-page link extraction returned DJ YS's Instagram, TikTok, YouTube, and Facebook destinations from this page (scrape `01a0646c-3c0b-702a-8014-e5c050ee3763`, HTTP 200). | First-party story link and canonical social destinations. | Wix-hosted page images not copied; supplied local DJ YS assets remain the visual source. |
| [MicDrop Entertainment talent profile](https://www.micdropentertainment.com/talent-content/dj-ys) | Talent profile describes touring, international, corporate, club, and Minnesota Wild work. | Supporting booking-history link and conservative paraphrase. | Headshot and other publisher-hosted media not copied. |

## Rights and reliability decisions

- Only already-supplied DJ YS media is rendered by the Site.
- Instagram and publisher pages are linked as sources; expiring CDN URLs and third-party mirrors are excluded.
- The Barack Obama inauguration claim remains hidden from new homepage copy, in line with the existing approval gate.
- Counts, follower totals, pricing, rankings, and availability are omitted because they drift or require separate approval.
- This is a private review build. Public launch remains unapproved in `PACKAGE_MANIFEST.json`.
