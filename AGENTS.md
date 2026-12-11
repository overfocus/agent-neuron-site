# agent-neuron-site (neuron.kevinferron.com)

- Run `npm run build` before you finish; it type-checks and prerenders every page.
- Change a tutorial step only after running it on the engine, and paste the output it really printed.
- When the spec moves (a new option, decision or fixture count), update `FACTS` in `data/site.ts` and its date.
- Private agent-neuron repos (studio, life, the private job networks) are described by purpose only: no links,
  no job details, no client names. Use made-up data in every example.
- Shared files are copies: fix them in their canonical repo (kftcda for the credit, portfolio for lib/utils.ts).
- A push to `main` is a production deploy once the Vercel project exists: only on Kevin's go-ahead.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
