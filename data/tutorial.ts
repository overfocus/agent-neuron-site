import { LAB, specAnchor } from './site';

/**
 * The tutorial: one small review network, built a step at a time. Every file and command here was run on the engine
 * (neuron-engine 0.0.0 f15d37f, 2026-12-11) and the output below is what it printed, verbatim. The data is invented.
 *
 * `out` blocks are output, never typed; `sh` blocks are commands, never output. The viewer under a step replays that
 * step's own run from public/scenes/<id>.json, which scripts/scenes/build.mjs builds from the kept trace.
 */
export type Code = { file?: string; lang: 'js' | 'json' | 'sh' | 'text' | 'out'; body: string };
export type Step = {
  id: string;
  title: string;
  /** One line: what this step gets you. */
  goal: string;
  body: string[];
  code: Code[];
  /** What you should see once it worked, and the trap that usually stops people. */
  check?: string[];
  /** Why it behaved that way: the rule behind what you just watched. */
  explain?: string[];
  /** A real run of this step's network, replayed from its trace. */
  viewer?: { id: string; caption: string };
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
    { "id": "length",  "description": "Passes a draft of 20 characters or more.",
      "run": ["node", "length.mjs"], "may": { "read": ["."] } },
    { "id": "words",   "description": "Passes a draft with no banned words.",
      "run": ["node", "words.mjs"], "may": { "read": ["."] } },
    { "id": "judge",   "description": "Acts once both checks pass the same draft.",
      "run": ["node", "judge.mjs"], "threshold": 2, "within": 2000, "may": { "read": ["."] } },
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
    { "id": "intake", "description": "Hands the draft to both checks.",
      "run": ["node", "pass.mjs"], "may": { "read": ["."] } },
    { "id": "length", "description": "Passes a draft of 20 characters or more.",
      "run": ["node", "length.mjs"], "may": { "read": ["."] } },
    { "id": "words",  "description": "Passes a draft with no banned words.",
      "run": ["node", "words.mjs"], "may": { "read": ["."] } },
    { "id": "judge",  "description": "Acts once both checks pass the same draft.",
      "run": ["node", "judge.mjs"], "threshold": 2, "within": 2000, "may": { "read": ["."] } }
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
    { "id": "checks",  "description": "Composed: both checks and the judge.",
      "network": "checks.network.json" },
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

const humanNet = `{
  "version": 0,
  "name": "approval",
  "description": "A draft goes to a person, and their answer is recorded.",
  "neurons": [
    { "id": "drafts", "description": "Where drafts enter.", "source": true },
    { "id": "editor", "description": "A person decides: publish it, or hold it.", "human": true },
    { "id": "note", "description": "Records the answer.", "run": ["node", "note.mjs"], "may": { "read": ["."] } }
  ],
  "links": [
    { "from": "drafts", "to": "editor" },
    { "from": "editor", "to": "note" }
  ]
}`;

const humanNote = `// Records the answer a person gave. A person's answer arrives as text.
const answer = JSON.parse(await new Response(process.stdin).text());
console.log(JSON.stringify({ recorded: answer }));`;

const humanInputs = `{"at": 0, "source": "drafts", "payload": {"id": "d1", "text": "A short note about the garden.",
  "options": [{"id": "publish", "label": "Publish it"}, {"id": "hold", "label": "Hold for later"}]}}`;

const confine = `{ "version": 0, "tools": ["/opt/homebrew", "/usr/bin", "/bin"] }`;

export const STEPS: Step[] = [
  {
    id: 'install',
    title: 'Get the engine',
    goal: 'One binary on your PATH. Nothing else to install.',
    body: [
      'You need a Rust toolchain (`cargo`) and Node 22 or later. The engine uses the Rust standard library only, so this build fetches no dependencies, and the programs in this tutorial are small Node files with nothing to install.',
    ],
    code: [
      {
        lang: 'sh',
        body: `git clone https://github.com/overfocus/agent-neuron
cd agent-neuron && cargo install --path rust-engine --locked
neuron-engine --version`,
      },
      { lang: 'out', body: `neuron-engine 0.0.0 f15d37f` },
      { lang: 'sh', body: `mkdir ~/review-tutorial && cd ~/review-tutorial` },
    ],
    check: [
      '`neuron-engine --version` prints the version and the commit it was built from; yours names a different commit, which is expected. Every command in this tutorial runs in the folder you just made.',
    ],
    explain: [
      'There is no server to start and no package to add to your project. `neuron-engine` is the whole runtime: it starts your programs as ordinary child processes and applies the rules in the network file between them.',
    ],
    spec: { href: specAnchor('0. Quick start for neuron authors (informative)'), label: 'SPEC 0: quick start for neuron authors' },
  },
  {
    id: 'a-neuron-is-a-program',
    title: 'A neuron is a program',
    goal: 'A five-line script that reads JSON and answers it.',
    body: [
      'The engine starts the program, writes one JSON value to its stdin, and reads one JSON value from its stdout. No library to link and no SDK: any language that can read a line and print one will do.',
      'Save this as `length.mjs`. It passes a draft only when the text is long enough to publish:',
    ],
    code: [
      { file: 'length.mjs', lang: 'js', body: length },
      { lang: 'sh', body: `echo '{"id":"d0","text":"A short note about the garden."}' | node length.mjs` },
      { lang: 'out', body: `{"id":"d0","ok":"length"}` },
    ],
    check: [
      'The one line of output is the whole answer. Run it with a shorter text and it prints nothing at all.',
    ],
    explain: [
      'Printing nothing is `quiet`: a real outcome that says “nothing to pass on”, not an error. Output must be one JSON value: a bare `console.log("ok")` fails the call with code `junk`. Logs belong on stderr, which the engine passes through and never parses.',
      'The program sees only `PATH` and the environment variables its neuron names in `env`, so an API key has to be asked for by name before it is visible.',
    ],
    spec: { href: specAnchor('0. Quick start for neuron authors (informative)'), label: 'SPEC 0: quick start for neuron authors' },
  },
  {
    id: 'a-network-file',
    title: 'Wire four programs into a network file',
    goal: 'One JSON file that lists the neurons and the links between them.',
    body: [
      'Write the rest of the review team: a second check (`words.mjs`), a `judge.mjs` that combines them, and `publish.mjs`, which records what passed. Then describe them in `review.network.json`.',
      'A `source` is where inputs enter from outside. A `run` neuron is a program started once per input. `may` states what the program touches, which is what a confined run holds it to (step 7).',
    ],
    code: [
      { file: 'words.mjs', lang: 'js', body: words },
      { file: 'judge.mjs', lang: 'js', body: judge },
      { file: 'publish.mjs', lang: 'js', body: publish },
      { file: 'review.network.json', lang: 'json', body: review },
      { lang: 'sh', body: `neuron-engine check review.network.json` },
      { lang: 'out', body: `checked review.network.json: 0 errors, 0 warnings` },
    ],
    check: [
      '`check` prints `0 errors` (warnings can be harmless). A misspelled field is an error naming the field and its line, not a silent default.',
    ],
    explain: [
      'The file is closed JSON: a field the schema does not list is refused, and every value is a literal, with no templating. That is what lets an editor, a form or another engine know everything a file can say before anything runs.',
    ],
    spec: { href: specAnchor('2. The network file (normative)'), label: 'SPEC 2: the network file' },
  },
  {
    id: 'check-and-run',
    title: 'Feed it drafts and watch what happens',
    goal: 'Three drafts in; one published, two stopped by a check.',
    body: [
      'Inputs are JSON lines: when it arrives (`at`, in milliseconds), which source it enters, and its payload. Write three drafts: one good, one too short, one carrying a banned word.',
      'Then run the network and read what came out.',
    ],
    code: [
      {
        file: 'inputs.jsonl',
        lang: 'json',
        body: `{"at": 0, "source": "drafts", "payload": {"id": "d1", "text": "A short note about the garden."}}
{"at": 0, "source": "drafts", "payload": {"id": "d2", "text": "Too short."}}
{"at": 0, "source": "drafts", "payload": {"id": "d3", "text": "Lorem ipsum, a placeholder that slipped in."}}`,
      },
      { lang: 'sh', body: `neuron-engine run review.network.json --inputs inputs.jsonl --trace trace.json` },
      { lang: 'out', body: `{"published":"d1"}\nran review: 21 events` },
      { lang: 'sh', body: `cat published.txt` },
      { lang: 'out', body: `d1` },
    ],
    check: [
      'The run prints the answer of every neuron with no outgoing links: `{"published":"d1"}`, then a count of the events it wrote. `cat published.txt` shows the one draft that made it through.',
    ],
    explain: [
      '`d2` failed `length` and `d3` failed `words`, so for each of them only one check spoke. The judge never got its second sender, and nothing was published: a quiet neuron ends that branch of the trace.',
      '`trace.json` is the full record: every signal, answer, quiet, drop and cut, in the order the engine decided them.',
    ],
    viewer: {
      id: 'review',
      caption: 'This step, replayed: three drafts, two checks, the judge holding until two senders agree, and publish. The run is 2.3 seconds long; the clock under the picture is the trace’s own `t`, in milliseconds.',
    },
    spec: { href: specAnchor('7. The trace (normative)'), label: 'SPEC 7: the trace' },
  },
  {
    id: 'threshold',
    title: 'Agreement: threshold and within',
    goal: 'Make the expensive step run only when cheap steps agree.',
    body: [
      '`judge` has `"threshold": 2`. It acts only when two distinct senders have each sent it an input on the same trace, and then runs once with all of them in `inputs`. A sender that sends again replaces its own earlier input; it never counts twice.',
      '`"within": 2000` is how long a held input waits for a partner. After two seconds alone it is dropped with reason `expired`. This is the rule that lets a slow, expensive neuron (a model call, a reviewer) run only when the cheap ones agree it is worth it.',
    ],
    code: [
      {
        lang: 'json',
        body: `{"payload":{"id":"d1","ok":"length"},"inputs":[{"id":"d1","ok":"words"},{"id":"d1","ok":"length"}]}`,
      },
    ],
    check: [
      'This is what the judge read on stdin for `d1`, captured by running the same network with a judge that also wrote its input down: the two inputs in arrival order, and the last one to arrive as `payload`. Which check arrives first is a race between two processes.',
    ],
    explain: [
      'A threshold is a count of *senders*, not of messages, and each sender contributes at most one input per trace. That is why a retry from the same check can never fake agreement.',
    ],
    spec: { href: specAnchor('5. Threshold, hops and staleness (normative)'), label: 'SPEC 5: threshold, hops and staleness' },
    lab: { href: `${LAB}/agreement`, label: 'Agreement' },
  },
  {
    id: 'staleness',
    title: 'Staleness: newer work cuts older work',
    goal: 'Cancel a call without writing any cancellation code.',
    body: [
      'An input may carry a `replaces` key. When a newer input arrives with the same key, older work for that key that is still waiting is dropped, and work that is already running is cut: the engine sends the process group SIGTERM, then SIGKILL after a grace period.',
      'Two edits of the same note, five milliseconds apart:',
    ],
    code: [
      {
        file: 'edits.jsonl',
        lang: 'json',
        body: `{"at": 0, "source": "drafts", "payload": {"id": "d4", "text": "First go at the garden note."}, "replaces": "garden-note"}
{"at": 5, "source": "drafts", "payload": {"id": "d5", "text": "Second, better go at the garden note."}, "replaces": "garden-note"}`,
      },
      { lang: 'sh', body: `neuron-engine run review.network.json --inputs edits.jsonl --trace trace.json` },
      { lang: 'out', body: `{"published":"d5"}\nran review: 17 events` },
      { lang: 'sh', body: `grep -o '"reason":"[a-z]*"' trace.json | sort | uniq -c` },
      { lang: 'out', body: `   2 "reason":"replaced"` },
    ],
    check: [
      'Only `d5` is published, and the trace records two drops with reason `replaced`: one held input at each check for `d4`.',
    ],
    explain: [
      'Both checks were still working on `d4` when `d5` arrived, so both were cut. Nobody wrote a cancel handler; the key on the input was enough. A running call is never left half-cut: the engine kills the whole process group and settles its cost.',
    ],
    viewer: {
      id: 'staleness',
      caption: 'The same network on the two edits: the first draft’s calls are cut (amber drops), and only the newer draft reaches publish.',
    },
    spec: { href: specAnchor('5.4 Staleness'), label: 'SPEC 5.4: staleness' },
    lab: { href: `${LAB}/typing`, label: 'Typing' },
  },
  {
    id: 'effects',
    title: 'Effects: the step that cannot be taken back',
    goal: 'Mark the one call whose outcome must never be guessed.',
    body: [
      '`publish` is marked `"effect": true`. The engine never cuts an effect call that has started because its input went stale, and if the call crashes or times out the outcome is `unknown`, not `error`: nobody can tell whether the write happened. That is why an effect wants an idempotency key: `publish` could check for the draft’s id before appending.',
      'An effect’s `may` is its declaration of what it touches: `publish` reads its own folder and writes one file. Without `may`, a neuron is declared to touch nothing.',
    ],
    code: [
      {
        file: 'confine.json',
        lang: 'json',
        body: confine,
      },
      {
        lang: 'sh',
        body: `neuron-engine run review.network.json --inputs inputs.jsonl --confine confine.json --trace trace.json`,
      },
      { lang: 'out', body: `{"published":"d1"}\nran review: 21 events` },
    ],
    check: [
      'The confined run prints exactly what the unconfined one did. On macOS the engine holds every program to its own `may`: the checks can read the folder their scripts are in, and `publish` can append to that one file and nothing else.',
    ],
    explain: [
      'Confinement fails closed: a program that reads something its `may` does not name is refused by the platform, and that refusal is the program’s own error. Delete `"may": { "read": ["."] }` from `length` and the confined run reports an error at `length` instead of quietly reading its script. `tools` in the confine file are the trees this machine keeps interpreters in, given outside the network file.',
      'A run that does not ask for `--confine` is not confined, and the engine never describes it as such.',
    ],
    spec: { href: specAnchor('11. Effects (normative)'), label: 'SPEC 11: effects' },
    lab: { href: `${LAB}/notify`, label: 'Effects' },
  },
  {
    id: 'compose',
    title: 'Compose: a network as one neuron',
    goal: 'Wrap the three checks behind a single neuron with a sealed inside.',
    body: [
      'A network is itself a piece of software, so it can be wrapped as a neuron. Move the checks and the judge into a file with an `entry` and an `exit` (and no source), give it a pass-through `intake`, and name that file from the outer network:',
    ],
    code: [
      { file: 'pass.mjs', lang: 'js', body: `// Hands its input on unchanged.\nprocess.stdout.write(await new Response(process.stdin).text());` },
      { file: 'checks.network.json', lang: 'json', body: checks },
      { file: 'composed.network.json', lang: 'json', body: composed },
      {
        lang: 'sh',
        body: `neuron-engine run composed.network.json --inputs inputs.jsonl --trace trace.json`,
      },
      { lang: 'out', body: `{"published":"d1"}\nran review-composed: 11 events` },
    ],
    check: [
      'The same draft is published, and the outer trace has 11 events instead of 21: the inside is one call from out here.',
    ],
    explain: [
      'The wrapper is a boundary: from outside, a signal goes in and a reply comes out. Inner ids, inner signals and inner errors never appear in anything reported about the outer network. A supplier’s internals, a credential, a private deliberation can sit inside one.',
    ],
    viewer: {
      id: 'composed',
      caption: 'The same run, drawn: `checks` is one glass shell with the three inner neurons sealed inside it, and the outer trace never names them.',
    },
    spec: { href: specAnchor('2.6 Composed neurons and sealing'), label: 'SPEC 2.6: composed neurons and sealing' },
    lab: { href: `${LAB}/composed`, label: 'A composed neuron' },
  },
  {
    id: 'feed',
    title: 'A feed: the answer names who sees it',
    goal: 'Route each item to a few recipients instead of all of them.',
    body: [
      'Every answer goes along every outgoing link, so a board linked to a hundred agents would show every post to all hundred. An answer may instead name `to`, a few of its links, and then only those see it. A neuron that decides who sees what is a feed. Nothing new in the engine: decision 0028 measured this as a pattern and kept it that way.',
      'The board here is a `serve` neuron: one long-lived process speaking JSON lines, so it can remember. It says `ready`, then gets one `signal` line per input and answers each by its `re`. It shows each post to the agent with the best record on its topic, and the agents’ notes are that record.',
    ],
    code: [
      { file: 'board.mjs', lang: 'js', body: feedBoard },
      { file: 'agent.mjs', lang: 'js', body: feedAgent },
      { file: 'feed.network.json', lang: 'json', body: feedNet },
      { file: 'posts.jsonl', lang: 'json', body: feedPosts },
      {
        lang: 'sh',
        body: `neuron-engine run feed.network.json --inputs posts.jsonl --trace trace.json`,
      },
      { lang: 'out', body: `ran feed: 35 events` },
      {
        lang: 'sh',
        body: `grep '"type":"signal"' trace.json | grep -o '"from":"board","to":\\[[^]]*\\]'`,
      },
      {
        lang: 'out',
        body: `"from":"board","to":["ada"]
"from":"board","to":["lin"]
"from":"board","to":["sam"]
"from":"board","to":["ada"]
"from":"board","to":["lin"]`,
      },
    ],
    check: [
      'Five posts, five targeted deliveries. The first three go to a different agent each; the second tides post returns to `ada` and the second glass post to `lin`, because their notes made them the ones with a record.',
    ],
    explain: [
      'The board and the agents form a loop, so the agents carry `maxHops` and `check` accepts the cycle. A program never sees who sent a signal, so each agent puts its own name in its note.',
      'At scale this is the difference between a blizzard and a few clean threads. With 24 identical agents and 240 posts, a feed of three agents plus one at random showed each agent 40 posts instead of 240, cut duplicate work from about 2,160 to about 350, left 2% of posts untaken, and grew a specialist for 7 of the 8 topics: the routing is what made identical agents differ.',
    ],
    viewer: {
      id: 'feed',
      caption: 'This step’s run: the board names who sees each post, and each agent answers once and returns a note. Watch an arrow leave the board with one name on it, not three.',
    },
    spec: { href: specAnchor('3.2 Level 1: serve'), label: 'SPEC 3.2: level 1, and a reply’s to' },
    also: { href: 'https://github.com/overfocus/agent-neuron/blob/main/docs/decisions/0028-a-feed-per-neuron.md', label: 'Decision 0028: a feed per neuron' },
  },
  {
    id: 'people',
    title: 'People are neurons too',
    goal: 'Put a person in the network and record their decision.',
    body: [
      'A `human` neuron is a person answering on the engine’s desk, a local page, instead of a program. The engine opens it when an input reaches that neuron and prints the link. The port and the token are new every run; this is what one run printed:',
    ],
    code: [
      { file: 'human.network.json', lang: 'json', body: humanNet },
      { file: 'note.mjs', lang: 'js', body: humanNote },
      { file: 'human-inputs.jsonl', lang: 'json', body: humanInputs },
      { lang: 'sh', body: `neuron-engine run human.network.json --inputs human-inputs.jsonl --trace trace.json` },
      {
        lang: 'out',
        body: `desk: http://127.0.0.1:50543/?token=ac67257099c87a5bc6892cbc65143982
desk item: {"item":"i-1","neuron":"editor","timeout":30000}
desk answer: {"item":"i-1","kind":"choose","text":"publish","option":"publish"}
{"recorded":"publish"}
ran approval: 5 events`,
      },
    ],
    check: [
      'Open the `desk:` link and the item is there: the payload, the two options, an Approve, a No, a box for your own text, and a line for why. Choose “Publish it” and the run finishes with the answer recorded.',
    ],
    explain: [
      'Every answer is recorded with who answered, which item, what they chose and the reason they typed, in the run’s record: the desk shows the same list under “Record”. Answers can also be refused: `--grants` names which person may answer which neuron, and a wrong answer is rejected with the reason.',
      '`threshold` works the same on people: on a human neuron it asks for that many distinct reviewers before the step acts. That is how a real quorum, with names attached, is a network rule rather than a meeting.',
    ],
    viewer: {
      id: 'quorum',
      caption: 'A bigger version from the demos: two reviewers answer on the desk, a threshold-2 join waits for both, the lead’s gate is asked, and the merge runs as an effect. The two people at the left are the ones the engine was waiting on.',
    },
    spec: { href: specAnchor('3.4 human (thin)'), label: 'SPEC 3.4 and appendix D: human neurons' },
    lab: { href: `${LAB}/team-decisions`, label: 'A team decides' },
  },
  {
    id: 'watch',
    title: 'Watch a run, and keep it',
    goal: 'See the events live, then replay them in 3D.',
    body: [
      'Add `--stream events.jsonl` to any run to get events live as they happen, one JSON line each, in the same order the trace keeps them:',
    ],
    code: [
      { lang: 'sh', body: `neuron-engine run review.network.json --inputs inputs.jsonl --stream events.jsonl` },
      { lang: 'sh', body: `head -2 events.jsonl` },
      {
        lang: 'out',
        body: `{"type":"signal","t":0,"id":"1","from":"drafts","to":["length","words"],"trace":"1","hops":0,"payload":{"type":"json","data":{"id":"d1","text":"A short note about the garden."}}}
{"type":"signal","t":0,"id":"2","from":"drafts","to":["length","words"],"trace":"2","hops":0,"payload":{"type":"json","data":{"id":"d2","text":"Too short."}}}`,
      },
      {
        lang: 'sh',
        body: `git clone https://github.com/overfocus/agent-neuron-demos
cd agent-neuron-demos
npm run setup
npm run watch colony`,
      },
    ],
    check: [
      '`npm run setup` builds the engine and Neuron Space next to the demos; `npm run watch colony` opens the 3D view and runs the demo into it, live.',
    ],
    explain: [
      'Neuron Space (agent-neuron-viz) draws a network file in 3D and plays the stream, or a kept trace, across it. The viewer on this page is the same scene code, playing the same trace files, with no server behind it.',
      'The demos run eight scenarios end to end in one line each: `quorum`, `backlog`, `spend`, `refunds`, `companies`, `oncall`, `colony` and `feed`. Swap the name to change the run.',
    ],
    lab: { href: LAB, label: 'The whole series on kevinferron.com' },
    also: { href: 'https://github.com/overfocus/agent-neuron-demos', label: 'agent-neuron-demos: the eight scenarios' },
  },
  {
    id: 'next',
    title: 'Where to go next',
    goal: 'The rest of the surface, in the order it pays off.',
    body: [
      'You have built a network, cut work that went stale, made a call that cannot be taken back, sealed a network inside one neuron, routed by recipient, and put a person in the loop. The rest is smaller than that.',
    ],
    code: [
      {
        lang: 'json',
        body: `{ "id": "notify", "http": { "url": "https://hooks.example.test/alert", "method": "POST" }, "retry": { "times": 3, "wait": 500 } }
{ "id": "fan", "run": ["node", "split.mjs"], "each": true }
{ "id": "budgeted", "run": ["node", "model.mjs"], "cost": { "credits": 2 }, "maxInflight": 1 }
{ "id": "far", "run": ["node", "work.mjs"], "timeout": 60000, "env": ["API_KEY"], "cwd": "work" }`,
      },
      { lang: 'sh', body: `neuron-engine mcp` },
    ],
    explain: [
      '`http` neurons call an endpoint with the same rules as any other call; `retry` re-runs a failed call `times` times, `wait` apart; `each` turns an array answer into one signal per item; `cost` and the network’s `budget` cap what a trace may spend; `maxInflight` bounds how many calls one neuron has at once; peers send a neuron’s calls to another machine; and `neuron-engine mcp` lets an agent check, describe, run and read networks itself.',
      'The spec is the authority for all of it. The decision records say why each rule is the way it is, and the fixtures are what any engine has to pass.',
    ],
    spec: { href: specAnchor('2.4 Options'), label: 'SPEC 2.4: options' },
    also: { href: 'https://github.com/overfocus/agent-neuron/tree/main/docs/decisions', label: 'The decision records' },
  },
];
