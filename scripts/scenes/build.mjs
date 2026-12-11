// Builds the scene files the site's viewer plays: one per real run, slimmed to what a picture needs. The raw traces
// under src/ are kept exactly as the engine wrote them (copy them from a run with the command named in SCENES below),
// so every scene on the site can be traced back to the run that produced it.
//
//   node scripts/scenes/build.mjs          # write public/scenes/*.json
//   node scripts/scenes/build.mjs --check  # fail if a scene does not name a neuron the run declared
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.join(root, 'public/scenes');

/** The engine every tutorial run below was made with, as `neuron-engine --version` prints it. */
const ENGINE = 'neuron-engine 0.0.0 f15d37f';

/** Every scenario: its raw trace, the line the viewer credits, and what only the demo harness knows. */
const SCENES = [
  {
    id: 'review',
    trace: 'review.trace.json',
    title: 'The review network',
    note: 'ran review: 21 events',
    source: { run: 'neuron-engine run review.network.json --inputs inputs.jsonl', engine: ENGINE, date: '2026-12-11' },
  },
  {
    id: 'staleness',
    trace: 'staleness.trace.json',
    title: 'Newer work cuts older work',
    note: 'ran review: 17 events, 2 cuts (replaced)',
    source: { run: 'neuron-engine run review.network.json --inputs edits.jsonl', engine: ENGINE, date: '2026-12-11' },
  },
  {
    id: 'composed',
    trace: 'composed.trace.json',
    title: 'A network as one neuron',
    note: 'ran review-composed: 11 events',
    source: { run: 'neuron-engine run composed.network.json --inputs inputs.jsonl', engine: ENGINE, date: '2026-12-11' },
  },
  {
    id: 'feed',
    trace: 'feed.trace.json',
    title: 'A feed: the answer names who sees it',
    note: 'ran feed: 35 events',
    source: { run: 'neuron-engine run feed.network.json --inputs posts.jsonl', engine: ENGINE, date: '2026-12-11' },
  },
  {
    id: 'colony',
    trace: 'colony.trace.json',
    title: 'The colony: 12 ants, no one in charge',
    note: 'ran colony: 1,552 events',
    walk: 'ants',
    ground: { evaporate: 0.25 },
    source: { run: 'npm run demo colony (agent-neuron-demos)', engine: 'agent-neuron-demos', date: '2026-12-11' },
  },
  {
    id: 'quorum',
    trace: 'quorum.trace.json',
    title: 'A team decides',
    note: 'ran quorum: 17 events, 3 people answered on the desk',
    source: { run: 'npm run demo quorum (agent-neuron-demos)', engine: 'agent-neuron-demos', date: '2026-12-11' },
  },
  {
    id: 'backlog',
    trace: 'backlog.trace.json',
    title: 'A week for a team of three',
    note: 'ran backlog: 394 events, 22 finished traces',
    source: { run: 'npm run demo backlog (agent-neuron-demos)', engine: 'agent-neuron-demos', date: '2026-12-11' },
  },
];

const check = process.argv.includes('--check');

/** Only the fields the picture reads: its clock, what moved, and where a colony left its stock. */
function slim(e) {
  const out = { type: e.type, t: e.t };
  for (const k of ['id', 'from', 'to', 'neuron', 'reason', 'place', 'v', 'cause', 'replyTo']) {
    if (e[k] !== undefined) out[k] = e[k];
  }
  // The colony's stock broadcast (food and what is left) is drawn on the food's label; nothing else's payload is.
  const data = e.payload?.type === 'json' ? e.payload.data : undefined;
  if (data && typeof data === 'object' && typeof data.food === 'string' && typeof data.left === 'number') {
    out.payload = { type: 'json', data: { food: data.food, left: data.left } };
  }
  return out;
}

mkdirSync(out, { recursive: true });
const seen = [];
for (const s of SCENES) {
  const trace = JSON.parse(readFileSync(path.join(here, 'src', s.trace), 'utf8'));
  const network = {
    name: trace.demo ?? s.id,
    description: trace.description ?? '',
    neurons: trace.neurons ?? [],
    links: trace.links ?? [],
  };
  const ids = new Set(network.neurons.map((n) => n.id));
  const places = new Set();
  for (const e of trace.events ?? []) {
    if (e.type === 'ground' && e.place) places.add(e.place);
    for (const id of [e.from, e.neuron, ...(e.to ?? [])]) {
      if (!id) continue;
      // A ground place is a route target, not a neuron; anything else must be one the file declares.
      if (!ids.has(id) && !places.has(id)) seen.push(`${s.id}: event ${e.id ?? e.t} names ${id}, which the network does not declare`);
    }
  }
  const walk = s.walk === 'ants' ? network.neurons.filter((n) => n.id.startsWith('ant-')).map((n) => n.id) : s.walk;
  const scenario = {
    id: s.id,
    title: s.title,
    note: s.note,
    network,
    events: (trace.events ?? []).map(slim),
    ...(walk?.length ? { walk } : {}),
    ...(s.ground ? { ground: s.ground } : {}),
    source: { run: s.source.run, engine: s.source.engine, date: s.source.date },
  };
  const file = path.join(out, `${s.id}.json`);
  writeFileSync(file, JSON.stringify(scenario));
  console.log(
    `${s.id.padEnd(10)} ${String(scenario.network.neurons.length).padStart(4)} neurons  ` +
      `${String(scenario.events.length).padStart(5)} events  ${(readFileSync(file).length / 1024).toFixed(1)} KiB`,
  );
}

if (seen.length) {
  console.error('\nnaming problems:');
  for (const s of seen) console.error('  ' + s);
  if (check) process.exitCode = 1;
}
