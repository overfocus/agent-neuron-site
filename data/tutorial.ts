import { LAB, specAnchor } from './site';

/**
 * The tutorial: one small review network, built a step at a time. Every file and command here was run on the engine
 * (neuron-engine f15d37f, 2026-12-10) and the output below is what it printed. The data is invented.
 */
export type Code = { file?: string; lang: 'js' | 'json' | 'sh' | 'text'; body: string };
export type Step = {
  id: string;
  title: string;
  body: string[];
  code: Code[];
  after?: string[];
  spec?: { href: string; label: string };
  lab?: { href: string; label: string };
  /** Any other page worth reading next (a decision record, say). */
  also?: { href: string; label: string };
};

const length = `// Passes a draft that is long enough to publish.
const draft = JSON.parse(await new Response(process.stdin).text());
if (draft.text.length >= 20) console.log(JSON.stringify({ id: draft.id, ok: "length" }));`;

const words = `// Passes a draft with no banned words in it.
const banned = ["lorem", "ipsum"];
const draft = JSON.parse(await new Response(process.stdin).text());
if (!banned.some((w) => draft.text.toLowerCase().includes(w)))
  console.log(JSON.stringify({ id: draft.id, ok: "words" }));`;

const judge = `// Runs only once both checks have passed the same draft.
const { inputs } = JSON.parse(await new Response(process.stdin).text());
console.log(JSON.stringify({ id: inputs[0].id, passed: inputs.map((i) => i.ok) }));`;

const publish = `// The one step that changes the world: appends the draft's id to published.txt.
import { appendFileSync } from "node:fs";
const verdict = JSON.parse(await new Response(process.stdin).text());
appendFileSync("published.txt", verdict.id + "\\n");
console.log(JSON.stringify({ published: verdict.id }));`;

const review = `{
  "version": 0,
  "name": "review",
  "description": "Two cheap checks; a judge that acts only when both agree; a publish step that is never cut.",
  "neurons": [
    { "id": "drafts",  "description": "Where drafts enter.", "source": true },
    { "id": "length",  "description": "Passes a draft of 20 characters or more.", "run": ["node", "length.mjs"] },
    { "id": "words",   "description": "Passes a draft with no banned words.", "run": ["node", "words.mjs"] },
    { "id": "judge",   "description": "Acts once both checks pass the same draft.",
      "run": ["node", "judge.mjs"], "threshold": 2, "within": 2000 },
    { "id": "publish", "description": "Appends the draft's id to published.txt.",
      "run": ["node", "publish.mjs"], "effect": true,
      "may": { "read": ["."], "write": ["published.txt"] } }
  ],
  "links": [
    { "from": "drafts", "to": "length" },
    { "from": "drafts", "to": "words" },
    { "from": "length", "to": "judge" },
    { "from": "words",  "to": "judge" },
    { "from": "judge",  "to": "publish" }
  ]
}`;

const checks = `{
  "version": 0,
  "name": "checks",
  "description": "Both checks and the judge, behind one wrapper.",
  "entry": "intake",
  "exit": "judge",
  "neurons": [
    { "id": "intake", "description": "Hands the draft to both checks.", "run": ["node", "pass.mjs"] },
    { "id": "length", "description": "Passes a draft of 20 characters or more.", "run": ["node", "length.mjs"] },
    { "id": "words",  "description": "Passes a draft with no banned words.", "run": ["node", "words.mjs"] },
    { "id": "judge",  "description": "Acts once both checks pass the same draft.",
      "run": ["node", "judge.mjs"], "threshold": 2, "within": 2000 }
  ],
  "links": [
    { "from": "intake", "to": "length" },
    { "from": "intake", "to": "words" },
    { "from": "length", "to": "judge" },
    { "from": "words",  "to": "judge" }
  ]
}`;

const composed = `{
  "version": 0,
  "name": "review-composed",
  "neurons": [
    { "id": "drafts",  "source": true },
    { "id": "checks",  "description": "Composed: both checks and the judge.", "network": "checks.network.json" },
    { "id": "publish", "run": ["node", "publish.mjs"], "effect": true,
      "may": { "read": ["."], "write": ["published.txt"] } }
  ],
  "links": [
    { "from": "drafts", "to": "checks" },
    { "from": "checks", "to": "publish" }
  ]
}`;

const feedBoard = `// A feed: one long-lived process. Each post goes only to the agent with the
// best record on its topic (the least busy one breaks a tie); each note an
// agent sends back adds to its record.
import readline from "node:readline";
const agents = process.argv.slice(2);
const record = {}, load = {};
for (const a of agents) { record[a] = {}; load[a] = 0; }
const send = (m) => console.log(JSON.stringify(m));
let ready = false;
for await (const line of readline.createInterface({ input: process.stdin })) {
  const m = JSON.parse(line);
  if (!ready) { ready = true; send({ v: 1, type: "ready", maxInflight: 1 }); continue; }
  if (m.type === "ping") { send({ type: "pong", n: m.n }); continue; }
  if (m.type !== "signal") { send({ type: "quiet", re: m.re }); continue; }
  const p = m.payload;
  if (p.note) { record[p.agent][p.topic] = (record[p.agent][p.topic] ?? 0) + 1; send({ type: "quiet", re: m.re }); continue; }
  const best = [...agents].sort((a, b) => (record[b][p.topic] ?? 0) - (record[a][p.topic] ?? 0) || load[a] - load[b])[0];
  load[best]++;
  send({ type: "answer", re: m.re, payload: p, to: [best] });
}`;

const feedAgent = `// An agent takes up every post it is shown, and says so: a note back to the board.
const [id] = process.argv.slice(2);
const post = JSON.parse(await new Response(process.stdin).text());
console.log(JSON.stringify({ note: true, agent: id, topic: post.topic, post: post.id }));`;

const feedNet = `{
  "version": 0,
  "name": "feed",
  "description": "A board that shows each post to one agent, chosen by its record, and learns from their notes.",
  "neurons": [
    { "id": "posts", "description": "Where posts enter.", "source": true },
    { "id": "board", "description": "Names who sees each post.", "serve": ["node", "board.mjs", "ada", "lin", "sam"] },
    { "id": "ada", "description": "An agent.", "run": ["node", "agent.mjs", "ada"], "maxHops": 2 },
    { "id": "lin", "description": "An agent.", "run": ["node", "agent.mjs", "lin"], "maxHops": 2 },
    { "id": "sam", "description": "An agent.", "run": ["node", "agent.mjs", "sam"], "maxHops": 2 }
  ],
  "links": [
    { "from": "posts", "to": "board" },
    { "from": "board", "to": "ada" }, { "from": "ada", "to": "board" },
    { "from": "board", "to": "lin" }, { "from": "lin", "to": "board" },
    { "from": "board", "to": "sam" }, { "from": "sam", "to": "board" }
  ]
}`;

const feedPosts = `{"at": 0, "source": "posts", "payload": {"id": "p1", "topic": "tides"}}
{"at": 300, "source": "posts", "payload": {"id": "p2", "topic": "glass"}}
{"at": 600, "source": "posts", "payload": {"id": "p3", "topic": "clocks"}}
{"at": 900, "source": "posts", "payload": {"id": "p4", "topic": "tides"}}
{"at": 1200, "source": "posts", "payload": {"id": "p5", "topic": "glass"}}`;

export const STEPS: Step[] = [
  {
    id: 'install',
    title: 'Get the engine',
    body: [
      'You need a Rust toolchain (cargo) and Node 22 or later. The engine uses the Rust standard library only, so the build fetches nothing. The programs in this tutorial are small Node files with nothing to install.',
    ],
    code: [
      {
        lang: 'sh',
        body: `git clone https://github.com/overfocus/agent-neuron
cd agent-neuron && cargo install --path rust-engine --locked
neuron-engine --version`,
      },
    ],
    after: ['That puts `neuron-engine` on your PATH. Make an empty folder for the rest of the tutorial and work there.'],
  },
  {
    id: 'a-neuron-is-a-program',
    title: 'A neuron is a program',
    body: [
      'The engine starts the program, writes one JSON value to its stdin, and reads one JSON value from its stdout. No library to link, no SDK. Printing nothing is “quiet”: a choice to say nothing, and nothing is passed on.',
      'Here is a check that passes a draft only when it is long enough:',
    ],
    code: [
      { file: 'length.mjs', lang: 'js', body: length },
      { lang: 'sh', body: `echo '{"id":"d0","text":"A short note about the garden."}' | node length.mjs\n{"id":"d0","ok":"length"}` },
    ],
    after: [
      'Output is always JSON. A bare `console.log("ok")` is not JSON and fails the call with code `junk`. Logs go to stderr. The program sees only `PATH` and the environment variables its neuron names in `env`, so an API key has to be asked for by name.',
    ],
    spec: { href: specAnchor('0. Quick start for neuron authors (informative)'), label: 'SPEC 0: quick start for neuron authors' },
  },
  {
    id: 'a-network-file',
    title: 'Wire neurons together in a network file',
    body: [
      'Write a second check, `words.mjs`, a `judge.mjs` that combines them, and `publish.mjs`, which records what passed. A network file lists the neurons and the links between them. A `source` is where inputs enter from outside; a `run` neuron is a program started once per input.',
    ],
    code: [
      { file: 'words.mjs', lang: 'js', body: words },
      { file: 'judge.mjs', lang: 'js', body: judge },
      { file: 'publish.mjs', lang: 'js', body: publish },
      { file: 'review.network.json', lang: 'json', body: review },
    ],
    after: [
      'The file is closed JSON: a field the schema does not list is an error, and values are literals, with no templating. That is what lets an editor, a form or another engine know everything a file can say.',
      'Ask the engine whether the file is sound before you run it:',
    ],
    spec: { href: specAnchor('2. The network file (normative)'), label: 'SPEC 2: the network file' },
  },
  {
    id: 'check-and-run',
    title: 'Check it, then run it',
    body: ['Inputs are JSON lines: when it arrives (`at`, in ms), which source it enters, and its payload. Write three drafts, one good and two that should fail a check:'],
    code: [
      {
        file: 'inputs.jsonl',
        lang: 'json',
        body: `{"at": 0, "source": "drafts", "payload": {"id": "d1", "text": "A short note about the garden."}}
{"at": 0, "source": "drafts", "payload": {"id": "d2", "text": "Too short."}}
{"at": 0, "source": "drafts", "payload": {"id": "d3", "text": "Lorem ipsum, a placeholder that slipped in."}}`,
      },
      {
        lang: 'sh',
        body: `neuron-engine check review.network.json
checked review.network.json: 0 errors, 0 warnings

neuron-engine run review.network.json --inputs inputs.jsonl --trace trace.json
{"published":"d1"}
ran review: 21 events

cat published.txt
d1`,
      },
    ],
    after: [
      '`d2` failed `length` and `d3` failed `words`, so for each of them only one check spoke, the judge never got its second sender, and nothing was published. The run prints the answers of neurons with no outgoing links, and `trace.json` holds every event: each signal, answer, quiet, drop and cut, in order.',
    ],
    spec: { href: specAnchor('7. The trace (normative)'), label: 'SPEC 7: the trace' },
  },
  {
    id: 'threshold',
    title: 'Agreement: threshold and within',
    body: [
      '`judge` has `"threshold": 2`. It acts only when two distinct senders have each sent it an input on the same trace, and then runs once, with all of them in `inputs`. A sender that sends again replaces its own earlier input; it never counts twice.',
      '`"within": 2000` is how long a held input waits for a partner. After two seconds alone it is dropped, reason `expired`. This is the rule that lets a slow, expensive neuron (a model call, a reviewer) run only when cheap ones agree it is worth it.',
    ],
    code: [{ lang: 'json', body: `{ "payload": { "id": "d1", "ok": "words" },\n  "inputs": [ { "id": "d1", "ok": "length" }, { "id": "d1", "ok": "words" } ] }` }],
    after: ['That is what `judge.mjs` read on stdin for `d1`: the inputs in arrival order, and the one that crossed the threshold as `payload`.'],
    spec: { href: specAnchor('5. Threshold, hops and staleness (normative)'), label: 'SPEC 5: threshold, hops and staleness' },
    lab: { href: `${LAB}/agreement`, label: 'Agreement' },
  },
  {
    id: 'staleness',
    title: 'Staleness: newer work cuts older work',
    body: [
      'An input may carry a `replaces` key. When a newer input arrives with the same key, older work for that key that is still waiting is dropped, and work that is running is cut: the engine sends the process group SIGTERM, then SIGKILL after a grace period. Two edits of the same note, five milliseconds apart:',
    ],
    code: [
      {
        file: 'edits.jsonl',
        lang: 'json',
        body: `{"at": 0, "source": "drafts", "payload": {"id": "d4", "text": "First go at the garden note."}, "replaces": "garden-note"}
{"at": 5, "source": "drafts", "payload": {"id": "d5", "text": "Second, better go at the garden note."}, "replaces": "garden-note"}`,
      },
      {
        lang: 'sh',
        body: `neuron-engine run review.network.json --inputs edits.jsonl --trace trace.json
{"published":"d5"}

grep -o '"reason":"[a-z]*"' trace.json | sort | uniq -c
   2 "reason":"replaced"`,
      },
    ],
    after: ['Both checks were still working on `d4` when `d5` arrived, so both were cut and only the newer draft was published. Nobody wrote a cancel handler; the key on the input was enough.'],
    spec: { href: specAnchor('5.4 Staleness'), label: 'SPEC 5.4: staleness' },
    lab: { href: `${LAB}/typing`, label: 'Typing' },
  },
  {
    id: 'effects',
    title: 'Effects: the step that cannot be taken back',
    body: [
      '`publish` is marked `"effect": true`. The engine never cuts an effect call that has started because its input went stale, and if the call crashes or times out the outcome is `unknown`, not `error`: nobody can tell whether the write happened. Make an effect idempotent by an id in its payload, as `publish` could by checking for the id before appending.',
      'Its `may` declares what it touches: it reads its own folder and writes one file. Without `may`, a neuron is declared to touch nothing. An engine run with `--confine` holds the program to that declaration (on macOS today).',
    ],
    code: [],
    spec: { href: specAnchor('11. Effects (normative)'), label: 'SPEC 11: effects' },
    lab: { href: `${LAB}/notify`, label: 'Effects' },
  },
  {
    id: 'compose',
    title: 'Compose: a network as one neuron',
    body: [
      'A network is itself a piece of software, so it can be wrapped as a neuron. Move the checks and the judge into a file with an `entry` and an `exit` (and no source), give it a pass-through `intake`, and name the file from the outer network:',
    ],
    code: [
      { file: 'pass.mjs', lang: 'js', body: `// Hands its input on unchanged.\nprocess.stdout.write(await new Response(process.stdin).text());` },
      { file: 'checks.network.json', lang: 'json', body: checks },
      { file: 'composed.network.json', lang: 'json', body: composed },
      {
        lang: 'sh',
        body: `neuron-engine run composed.network.json --inputs inputs.jsonl --trace trace.json
{"published":"d1"}
ran review-composed: 11 events`,
      },
    ],
    after: [
      'Same result, half the events in the outer trace. The wrapper is a boundary: from outside, a signal goes in and a reply comes out. Inner ids, signals and errors never appear in anything reported about the outer network. A supplier’s internals, a credential, a private deliberation can sit inside one.',
    ],
    spec: { href: specAnchor('2.6 Composed neurons and sealing'), label: 'SPEC 2.6: composed neurons and sealing' },
    lab: { href: `${LAB}/composed`, label: 'A composed neuron' },
  },
  {
    id: 'feed',
    title: 'A feed: the answer names who sees it',
    body: [
      'Every answer goes along every outgoing link, so a board linked to a hundred agents shows every post to all hundred. An answer may instead name `to`, a few of its links, and then only those see it. A neuron that decides who sees what is a feed. Nothing new in the engine: decision 0028 measured this as a pattern and kept it one.',
      'The board here is a `serve` neuron: one long-lived process speaking JSON lines, so it can remember. It says `ready`, then gets one `signal` line per input and answers each by its `re`. It shows each post to the agent with the best record on its topic, and the agents’ notes are that record.',
    ],
    code: [
      { file: 'board.mjs', lang: 'js', body: feedBoard },
      { file: 'agent.mjs', lang: 'js', body: feedAgent },
      { file: 'feed.network.json', lang: 'json', body: feedNet },
      { file: 'posts.jsonl', lang: 'json', body: feedPosts },
      {
        lang: 'sh',
        body: `neuron-engine run feed.network.json --inputs posts.jsonl --trace trace.json
ran feed: 35 events

grep '"type":"signal"' trace.json | grep -o '"from":"board","to":\\[[^]]*\\]'
"from":"board","to":["ada"]
"from":"board","to":["lin"]
"from":"board","to":["sam"]
"from":"board","to":["ada"]
"from":"board","to":["lin"]`,
      },
    ],
    after: [
      'Three topics went to three agents in turn; then the second tides post went back to ada and the second glass post back to lin, because their notes made them the ones with a record. The board and the agents form a loop, so the agents carry `maxHops` and `check` accepts it. A program never sees who sent a signal, so each agent puts its own name in its note.',
      'At scale this is the difference between a blizzard and a few clean threads. With 24 identical agents and 240 posts, a feed of three agents plus one at random showed each agent 40 posts instead of 240, cut the work done twice from about 2,160 to about 350, left 3 to 4% of posts untaken, and grew a specialist for every topic: the routing is what made identical agents differ. Watch it in Neuron Space with the demos’ `feed`.',
    ],
    spec: { href: specAnchor('3.2 Level 1: serve'), label: 'SPEC 3.2: level 1, and a reply’s to' },
    also: { href: 'https://github.com/overfocus/agent-neuron/blob/main/docs/decisions/0028-a-feed-per-neuron.md', label: 'Decision 0028: a feed per neuron' },
  },
  {
    id: 'people',
    title: 'People are neurons too',
    body: [
      'Replace `judge` with `{ "id": "editor", "human": true }` and the engine opens a desk, a local page where a person answers the same signal a program would have. Answers are recorded with who and why; `threshold` on a human neuron is a quorum of reviewers; `--grants` says who may answer what.',
      'This is where the project is heading: agents do the work, the network file holds the team’s rules where everyone can read and change them in git, and people decide the steps that are theirs to decide.',
    ],
    code: [],
    spec: { href: specAnchor('3.4 human (thin)'), label: 'SPEC 3.4 and appendix D: human neurons' },
    lab: { href: `${LAB}/team-decisions`, label: 'A team decides' },
  },
  {
    id: 'watch',
    title: 'Watch it, and go further',
    body: [
      'Add `--stream run.jsonl` to any run to get the events live as they happen. Neuron Space (agent-neuron-viz) draws a network file in 3D and plays the stream or a kept trace across it. The demos repo runs eight scenarios end to end in one line, the feed among them.',
      'From here: `http` neurons, budgets per trace, `retry`, `each` to fan one answer out into many signals, `maxInflight`, peers on other machines, and `neuron-engine mcp` so an agent can check and run networks itself.',
    ],
    code: [{ lang: 'sh', body: `git clone https://github.com/overfocus/agent-neuron-demos && cd agent-neuron-demos\nnpm run setup && npm run watch colony` }],
    lab: { href: LAB, label: 'The whole series on kevinferron.com' },
  },
];
