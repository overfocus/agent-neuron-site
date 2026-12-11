# neuron.kevinferron.com

The front door for [agent-neuron](https://github.com/overfocus/agent-neuron): what it is for, how it is built,
a map of the spec, a tutorial, and every project built on it. The long-form story stays in the Lab series at
kevinferron.com/lab/agent-neuron; this site links into it.

Next.js 16, Tailwind v4, fully static. Every word lives in `data/`:

| File | Holds |
|---|---|
| `data/site.ts` | links, nav, and the numbers quoted (`FACTS`, with the date they were true) |
| `data/tutorial.ts` | the tutorial: every file and command was run on `neuron-engine` (f15d37f, 2026-12-11) |
| `data/projects.ts` | the showcase; private repos are described by purpose only, with no link |
| `data/useCases.ts` | from agent-neuron's `docs/USE-CASES.md` |

The 3D view is agent-neuron-viz's network scene (`components/viewer/`), playing a kept trace. `public/scenes/*.json` are
built from real runs by `node scripts/scenes/build.mjs`; the traces it reads are kept under `scripts/scenes/src/` exactly
as the engine wrote them. A scene names the run it came from, and fails the build if an event names a neuron the network
does not declare. three.js is loaded only by a page with a viewer.

`/feed` embeds the whole viewer instead: `public/viewer/` is a build of agent-neuron-viz (with its static-scenario mode,
`?scenario=<url>&side=<url>`) at base `/viewer/`, and `public/scenes/*.json.gz` are the broadcast/feed pair built from
the demos' runs by `node scripts/scenes/swarm.mjs`. Regenerate both after a viewer change:

```sh
(cd ../agent-neuron-viz && npx vite build --base=/viewer/)
rm -rf public/viewer && cp -R ../agent-neuron-viz/dist public/viewer
node scripts/scenes/swarm.mjs
```

```sh
npm install
npm run dev
npm run build
```

Shared files: `components/site-credit/SiteCredit.tsx` and `public/kftcda/avatar-128.png` (canonical in `kftcda`),
`lib/utils.ts` (canonical in `portfolio`). Screenshots in `public/shots/` are copies of the ones already published
on kevinferron.com's Lab pages, plus agent-neuron-infra's example map.
