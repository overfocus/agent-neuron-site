// Builds the feed page's two swarm scenarios from a real pair of demo runs: the same 120 agents, the same 300 posts,
// once broadcast (every agent sees every post) and once through the feed (a few agents per post). The viewer's static
// mode plays them side by side on one clock.
//
//   npm run scenes            # also builds the seven network scenes
//   npm run scenes -- --swarm # only this pair
//
// The raw traces come from the sibling agent-neuron-demos checkout (DEMOS_ROOT), because the broadcast trace is 11 MB
// and does not belong in this repository; only the gzipped scenario ships. Both runs announce the same swarm hint in
// the demo's manifest (hub, colour field, topics), which is what the view needs to draw them.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const demos = process.env.DEMOS_ROOT ?? path.resolve(root, '../agent-neuron-demos');
const out = path.join(root, 'public/scenes');

/** What the feed demo's manifest says: the neuron every post passes through, the field that colours it, and the topics. */
const HINT = {
  hub: 'board',
  key: 'topic',
  item: 'id',
  keys: ['tides', 'glass', 'orchards', 'bridges', 'lanterns', 'beekeeping', 'ferries', 'clocks'],
};

const PAIR = [
  {
    file: 'feed-120',
    run: 'feed-feed',
    title: 'The feed: 3 agents per post, plus one at random',
    note: 'npm run demo feed -- --agents 120 --posts 300 --mode feed',
  },
  {
    file: 'broadcast-120',
    run: 'feed-broadcast',
    title: 'The broadcast: every post to every agent',
    note: 'npm run demo feed -- --agents 120 --posts 300 --mode broadcast',
  },
];

/** The fields the view reads: its clock, the routing, and the payload's own numbers (a take says what it decided by). */
function slim(e) {
  const o = { type: e.type, t: e.t };
  // `status`/`what`/`message`/`code` are what the log line and the tooltips read: dropping them prints "undefined".
  for (const k of ['id', 'from', 'to', 'neuron', 'reason', 'replyTo', 'cause', 'status', 'what', 'message', 'code']) {
    if (e[k] !== undefined) o[k] = e[k];
  }
  const p = e.payload;
  if (p && p.type === 'json' && p.data && typeof p.data === 'object') {
    const keep = {};
    for (const k of ['id', 'topic', 'note', 'agent', 'post', 'share', 'chance', 'roll']) {
      if (p.data[k] !== undefined) keep[k] = p.data[k];
    }
    if (Object.keys(keep).length) o.payload = { type: 'json', data: keep };
  }
  return o;
}

mkdirSync(out, { recursive: true });
for (const p of PAIR) {
  const trace = JSON.parse(readFileSync(path.join(demos, 'runs', p.run, 'trace.json'), 'utf8'));
  const network = { name: trace.demo ?? p.file, description: trace.description ?? '', neurons: trace.neurons ?? [], links: trace.links ?? [] };
  const agents = network.neurons.filter((n) => n.id !== HINT.hub && n.kind !== 'source').length;
  if (agents !== 120) console.warn(`${p.run}: ${agents} agents beside the hub, not 120 — the copy says 120`);
  const scenario = {
    title: p.title,
    network,
    swarm: HINT,
    events: (trace.events ?? []).map(slim),
    autoplay: true,
  };
  const json = JSON.stringify(scenario);
  const gz = gzipSync(Buffer.from(json), { level: 9 });
  writeFileSync(path.join(out, `${p.file}.json.gz`), gz);
  console.log(
    `${p.file.padEnd(14)} ${String(scenario.events.length).padStart(6)} events  ` +
      `${(json.length / 1048576).toFixed(1)} MB raw -> ${(gz.length / 1024).toFixed(0)} KiB gz`,
  );
}
