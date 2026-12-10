# Protected Rooms integration
Current integration is a separate review branch, with these pinned parents:

- Cinematic polish/base: ce90b63b399d3b54e22cbcb81fc476b6dc070f69
- Four editorial destinations, source import: bd56826c9d9a34d381b99fd30d47d0d09f3a8419
- Latest exact destination media delta: 3f83a7ee5bbed62b4391f1d8167d9b81b7d9c89b (existing live crowd widescreen poster on On Stage)
- Rooms booking assist: aa0f283a33ad6e5442d7c48c2d609dcfb5f30faf
- Source import merge (only additive paths): 8dae66bf3365ef8c3b5dca7fdb18b33ed38f1527

The four reel Explore buttons drive to the editorial routes. The direct booking buttons retain the existing preselected event query. The optional intake appears once under the destination booking section and goes back to the editorial room it was opened from. Preview-only guards protect all review surfaces; a static assist sibling and the room allowlist ensure non-room slugs do not become new pages. Existing Vercel protection is retained. No credentials or provider flags changed. The included browser verification should exercise deterministic rules only.
