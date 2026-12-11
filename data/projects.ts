import { GH, LAB } from './site';

/**
 * Every agent-neuron project. Public repos get a link and a way to run them; private ones get their purpose and use
 * case only (Kevin, 2026-12-10): no link, no job details, no client names.
 */
export type Project = {
  name: string;
  /** One line: what it is. */
  line: string;
  /** What it is for, in a few sentences. */
  purpose: string;
  /** What it shows about agent-neuron. */
  shows: string[];
  visibility: 'public' | 'private';
  repo?: string;
  run?: string;
  lab?: { href: string; label: string };
  /** A live view of this project's run on this site (a page, not a repo). */
  watch?: { href: string; label: string };
  shot?: { src: string; alt: string; width: number; height: number };
  role: 'core' | 'see' | 'build' | 'apply';
};

export const ROLES: Record<Project['role'], { title: string; line: string }> = {
  core: { title: 'The core', line: 'The contract and the one engine that runs it.' },
  see: { title: 'Seeing a network', line: 'Ways to watch a run: in 3D, as a cast, as a city.' },
  build: { title: 'Building networks', line: 'Tools for writing, running and deciding inside networks.' },
  apply: { title: 'Networks at work', line: 'Real jobs written as network files.' },
};

export const PROJECTS: Project[] = [
  {
    name: 'agent-neuron',
    line: 'The specification, its conformance fixtures, and the Rust engine (`neuron-engine`).',
    purpose:
      'The contract every other project leans on. A network file says which programs exist, how they are linked and what rules each one carries; the engine checks the file, runs it, and writes a trace of everything that happened. The engine uses the Rust standard library only.',
    shows: ['The SPEC (version 0.1, draft) and 28 decision records', '354 conformance fixtures any engine must pass', 'An MCP server (`neuron-engine mcp`) so agents can check and run networks', 'Peers on other machines, a desk for people, confinement to what a neuron `may` touch'],
    visibility: 'public',
    repo: `${GH}/agent-neuron`,
    run: 'git clone https://github.com/overfocus/agent-neuron && cd agent-neuron\nnpm run demo:network   # builds the engine, then runs a small network\nnpm run check          # fmt, clippy, the tests, and all 354 fixtures',
    lab: { href: `${LAB}/the-idea`, label: 'The idea in one alert' },
    role: 'core',
  },
  {
    name: 'agent-neuron-viz',
    line: 'Neuron Space: a network drawn in 3D before any traffic, then the run played across its links.',
    purpose:
      'Pick a network file and see its shape; run it and watch every signal travel, then scrub back through the kept trace. It talks to the engine over MCP through a small bridge, and can attach to a run another process started.',
    shows: ['A network file is enough to draw a network', 'The live event stream and the trace are the same events', 'Attach mode follows any run that writes `runs/current.json`', 'A swarm view for a hub and hundreds of agents: every item a particle in its topic’s colour, specialists gathering into clusters'],
    visibility: 'public',
    repo: `${GH}/agent-neuron-viz`,
    run: 'git clone https://github.com/overfocus/agent-neuron-viz && cd agent-neuron-viz\n(cd ../agent-neuron/rust-engine && cargo build)   # the sibling checkout\nnpm install && npm run dev                        # http://localhost:5180',
    lab: { href: `${LAB}/neuron-space`, label: 'Neuron Space' },
    shot: { src: '/shots/neuron-space-network.png', alt: 'Neuron Space: a network of glowing green neurons in 3D, linked by lines, on a black field.', width: 1440, height: 813 },
    role: 'see',
  },
  {
    name: 'agent-neuron-demos',
    line: 'The decision surface: people and agents deciding together on the engine’s desk.',
    purpose:
      'Eight small demos where agents do the work, the network file holds the team’s rules, and people decide on the desk, each with their own link. Every answer is recorded with who and why. Everything is invented: the people, the app, the patches, the refunds.',
    shows: ['Quorum by `threshold`, a lead’s gate on an `effect`', 'Budgets that refuse a call before it starts', 'An ant colony on the ground: trails that strengthen and evaporate', 'A feed per agent against a broadcast: a sixth of the traffic, and identical agents that grow into specialists (decision 0028)'],
    visibility: 'public',
    repo: `${GH}/agent-neuron-demos`,
    run: 'git clone https://github.com/overfocus/agent-neuron-demos\ncd agent-neuron-demos\nnpm run setup\nnpm run watch colony',
    lab: { href: `${LAB}/quorum`, label: 'The demo chapters, from Quorum' },
    watch: { href: '/feed', label: 'the 120-agent broadcast against the feed' },
    shot: { src: '/shots/neuron-space-colony.png', alt: 'The colony demo in Neuron Space: ants as neurons walking trails between a nest and food.', width: 1440, height: 813 },
    role: 'build',
  },
  {
    name: 'agent-neuron-factory',
    line: 'A software factory as one network file: stages, transitions and human checkpoints.',
    purpose:
      'Research, triage, design, spec, implement, security and review are neurons; the transitions between them are links; the decisions that belong to a person are `human` neurons on the desk. Stages run on stand-in rules by default, or on Claude Code with `--real`. A second network, the QA graph, fans a sweep out over an app’s pages and files what it finds.',
    shows: ['`each` fan-out, `maxInflight`, `retry` in a real pipeline', 'A checkpoint as a `human` neuron joined by a `threshold`', 'Every run leaves a trace beside its result'],
    visibility: 'public',
    repo: `${GH}/agent-neuron-factory`,
    run: 'npm run check\nnpm run ask -- "Fix the typo in the footer copy"',
    lab: { href: 'https://kevinferron.com/lab/software-factories', label: 'Software factories' },
    role: 'apply',
  },
  {
    name: 'agent-neuron-infra',
    line: 'Infrastructure as a network: machines, groups and routes as one map the engine checks.',
    purpose:
      'An infrastructure diagram is already a graph. Here one network file names every machine, group and route of an environment; the engine checks it, a drawing comes straight from the file, and a run probes every route the map declares. The map is the code, the trace is the audit. It provisions nothing.',
    shows: ['A link may say what crosses it (`label`, decision 0026)', 'One file read three ways: check, draw, audit', 'A machine is a `run` neuron whose command is its probe'],
    visibility: 'public',
    repo: `${GH}/agent-neuron-infra`,
    run: 'npm run graph   # the drawing\nnpm run check   # the engine’s check, then the profile\nnpm run demo    # one real run of the example',
    shot: { src: '/shots/infra-workbox.svg', alt: 'The workbox example map: machines boxed into groups, routes drawn as labelled arrows, a registry, a secret and a volume as dashed attachments.', width: 1156, height: 842 },
    role: 'apply',
  },
  {
    name: 'agent-neuron-stage',
    line: 'A network is a cast, a run is a performance, drawn by maxcot.',
    purpose:
      'A neuron becomes a character: its id names it, its description is what it is, and a link is who it turns to. Run the network and the trace is the script. Every answer is a line and a face, every quiet is a shrug. The characters are drawn by shibli21’s maxcot, vendored unmodified.',
    shows: ['The trace is enough to replay a run as a story', '`at` places neurons in a room with depth (decisions 0011, 0025)', 'Seven scientists arguing with nobody taking turns'],
    visibility: 'public',
    repo: `${GH}/agent-neuron-stage`,
    run: 'npm install && npm run dev   # http://localhost:5210',
    lab: { href: `${LAB}/a-neuron-plays-a-character`, label: 'A neuron plays a character' },
    shot: { src: '/shots/the-lab-room.png', alt: 'The lab at night: drawn scientists standing in a room, a speech bubble over one of them.', width: 1440, height: 809 },
    role: 'see',
  },
  {
    name: 'agent-neuron-studio',
    line: 'A web studio for networks: every field as a form, the engine’s verdict, the run, the trace and the desk.',
    purpose:
      'The studio carries no list of its own of what a network may say: it asks the engine. You write a network as forms built from the closed schema, see the engine’s check as you type, run it, follow the trace, and answer the desk in the same page. A Jobs view turns a repo of jobs into cards you can start with a model per step.',
    shows: ['The schema is closed, so a form can be complete', 'Both run routes: MCP and a streamed run', 'Running a business as a board of jobs'],
    visibility: 'private',
    lab: { href: `${LAB}/business-like-a-video-game`, label: 'Running my business like a video game' },
    shot: { src: '/shots/studio-board.png', alt: 'The studio’s jobs board: cards for jobs, each with its steps and the model each step runs on.', width: 1440, height: 900 },
    role: 'build',
  },
  {
    name: 'agent-neuron-life',
    line: 'A generated city where every person’s mind and every place is a neuron, drawn in three.js.',
    purpose:
      'A seeded city of roads, a river, parks and a couple of hundred buildings. Every person has a mind run by the engine, and every place is a neuron with its own state. One neuron is the authority on each kind of fact: kin decides who exists, the land what it has left, goods who holds what, the council what was ruled. The page draws it all and decides none of it.',
    shows: ['Hundreds of neurons in long-lived runs', 'Authority by neuron instead of by controller', 'The page learns the network only from the stream'],
    visibility: 'private',
    lab: { href: `${LAB}/a-world-of-neurons`, label: 'A world of neurons' },
    shot: { src: '/shots/life-settlement.png', alt: 'An isometric settlement: huts, fields and paths, with people walking between them.', width: 1440, height: 557 },
    role: 'see',
  },
  {
    name: 'Private job networks',
    line: 'The networks that run real work for my business, one folder per job.',
    purpose:
      'Jobs written as network files and run on the installed engine, pinned to the agent-neuron commit they were last proven against. One of them, a swarm, generated a whole set of starter site templates in one run with no errors and no retries; a second run found nothing left to do. When a job needs something new from the engine, it is built in the public repo with made-up data, and the job picks it up.',
    shows: ['`each`, `retry`, `--result` and a neuron’s own settings, born from a real job (decision 0022)', 'An engine pin per consumer', 'Dry and real runs as two pairs of files'],
    visibility: 'private',
    role: 'apply',
  },
];
