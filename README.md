# neuron.kevinferron.com

The front door for [agent-neuron](https://github.com/overfocus/agent-neuron): what it is for, how it is built,
a map of the spec, a tutorial, and every project built on it. The long-form story stays in the Lab series at
kevinferron.com/lab/agent-neuron; this site links into it.

Next.js 16, Tailwind v4, fully static. Every word lives in `data/`:

| File | Holds |
|---|---|
| `data/site.ts` | links, nav, and the numbers quoted (`FACTS`, with the date they were true) |
| `data/tutorial.ts` | the tutorial: every file and command was run on `neuron-engine` (f15d37f, 2026-12-10) |
| `data/projects.ts` | the showcase; private repos are described by purpose only, with no link |
| `data/useCases.ts` | from agent-neuron's `docs/USE-CASES.md` |

```sh
npm install
npm run dev
npm run build
```

Shared files: `components/site-credit/SiteCredit.tsx` and `public/kftcda/avatar-128.png` (canonical in `kftcda`),
`lib/utils.ts` (canonical in `portfolio`). Screenshots in `public/shots/` are copies of the ones already published
on kevinferron.com's Lab pages, plus agent-neuron-infra's example map.
