# Room Notes content workflow

Room Notes reads versioned `.v0-cms/blog/*.md` through the same typed publisher for the homepage, index, article URLs and sitemap. The official v0 CMS editor recognizes `v0-cms.config.ts`. This branch does not connect an external v0 account, add a public CMS endpoint, embed the dashboard in the live site, or grant collaborators.

## Safe editing

- In an already authorized v0 project open its CMS tab; otherwise run `npm run dev:cms` in a local checkout (loopback only). Neither editor adds an in-site admin screen.
- Treat the stable lowercase kebab-case filename as the URL slug. New stories must start as `status: draft`. Only exact `published` is visible in the site, article URLs or sitemap; publishing to the live project is a separate human-approved deploy.
- Enter title, description, category, order, optional real date, local image and descriptive alt text, optional image position, and a related site page. Write the body in sections titled with `##`; use paragraphs, quotes or flat lists. Inline formatting is reduced to text; arbitrary HTML, embedded images and unsupported blocks are rejected.
- Use only approved public assets. Beta CMS uploads go into `public/v0-cms/` and are web-addressable even for a draft. Never place confidential review material there.
- Agents can create or edit drafts and run `npm run test:journal`; an authorized human reviews copy, rights, apparent commitments, and preview before changing status or approving deployment. Never have agents grant permissions, set a new item to published, or publish production on their own.
- Save only on the authorized review branch. Git records edits; this is not simultaneous collaborative editing or presence on a shared document.

Run `npm run test:journal` before submitting a content change. The CMS beta is an editor over Markdown, not an authorization layer or publish approval gate.

`npm run dev` watches the editorial folder and refreshes the public article index. `npm run build` compiles a fresh public-only artifact before Next starts; no raw Markdown or draft bodies are accessed by the deployed application. A published story with invalid metadata or markup fails the build rather than silently shipping partial content.
