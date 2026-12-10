/**
 * Where agent-neuron fits, from docs/USE-CASES.md in the agent-neuron repo, ranked by how well each fits the idea, not
 * by market size, and honest about where a router, a pipeline or an existing tool does as well. Every name is invented.
 */
export type UseCase = { title: string; line: string; why: string; catch?: string; built?: string };
export type Fit = { fit: 'Strong fit' | 'Moderate fit' | 'Weak fit'; line: string; cases: UseCase[] };

export const COMMON = [
  'Unrelated systems that no single controller understands, wrapped behind one interface.',
  'A stream where newer input makes older work stale, so dropping stale work matters.',
  'A person whose approvals are a natural signal for which connections should strengthen.',
  'Something worth sealing inside a composed neuron: credentials, a supplier’s internals, private deliberation.',
];

export const FITS: Fit[] = [
  {
    fit: 'Strong fit',
    line: 'Where the wrapper’s own rules do work a central router would have to rebuild.',
    cases: [
      {
        title: 'Live writing assistant',
        line: 'Helpers react to a writer’s text as it changes: a style script, a term list, a sealed citation neuron, and a model that rewrites only after a pause and a full sentence.',
        why: 'A continuous stream, helpers that gate themselves, and work that goes stale. A newer edit drops slow rewrites of old text.',
      },
      {
        title: 'Alert storm triage',
        line: 'Forty alerts in ninety seconds. Cheap detectors look first; a model forms a hypothesis only when two detectors flag the same alert.',
        why: 'Sources arrive out of order; each neuron decides for itself; `threshold` caps model calls (10 instead of 40 in the demo).',
        catch: 'A learned weight could mute the one source that matters in a new kind of failure.',
        built: '`npm run demo:network` in agent-neuron',
      },
      {
        title: 'Building fault triage',
        line: 'An alarm is diagnosed by heating, power and lift scripts, a model reading vibration logs, and a technician.',
        why: '“Wrap anything” at its strongest: different kinds of software no single controller understands. A supplier’s plant stays sealed in a composed neuron.',
      },
      {
        title: 'Game villagers who gossip',
        line: 'Each villager is a neuron; rumours travel along friendships as the player acts; walking away drops a half-written reply.',
        why: 'The graph is the game.',
        catch: 'The game loop still owns the world, and model latency rules out anything per frame.',
        built: 'agent-neuron-life and agent-neuron-stage go this way',
      },
      {
        title: 'Canary deploy guard',
        line: 'Metric neurons replace each reading window with the next; a person approves a promotion; one sealed neuron holds the deploy credentials.',
        why: 'Sources swap without touching a central engine, and the sealed deploy neuron limits the damage.',
        catch: 'An automated rollback that loops: it needs loop limits.',
      },
      {
        title: 'A shared board for a swarm',
        line: 'Past about a hundred agents, a board that shows every post to everyone fills every context and has many agents do the same work. A feed shows each post to the few agents whose record fits it.',
        why: 'A reply that names `to` is the feed, and the notes agents leave are its record: no new engine feature, and identical agents grow into specialists.',
        catch: 'A few percent of posts go untaken unless the feed keeps a slot for exploring.',
        built: '`npm run demo feed` in the demos repo (decision 0028)',
      },
      {
        title: 'A team decides how its agents run',
        line: 'Agent contributions land as desk items; two reviewers reach quorum; a lead gates the merge, an effect; budgets bound what any agent may spend.',
        why: 'The rules stop travelling as private prompt context and become a file the team can read, argue with and version in git.',
        built: '`npm run demo:team` and the demos repo',
      },
    ],
  },
  {
    fit: 'Moderate fit',
    line: 'It works, and shows the idea, but an existing tool already does most of it.',
    cases: [
      { title: 'Checks on every push', line: 'Scripts, a composed test suite that hides its retries, a gated model review and a person; a newer push cancels older work.', why: 'Staleness and gates come free.', catch: 'Existing CI already does most of this.' },
      { title: 'A software factory', line: 'Stages as neurons, transitions as links, checkpoints as people on the desk.', why: 'The pipeline’s rules are a file, and every run leaves a trace.', catch: 'A fixed pipeline under another name, until stages start disagreeing.', built: 'agent-neuron-factory' },
      { title: 'Greenhouse climate', line: 'Sensors broadcast; vents, heaters and misters act when two sensors agree; each bay is a composed neuron.', why: 'Threshold voting on real readings.', catch: 'An industrial controller does it better, and safety cut-offs stay in firmware.' },
      { title: 'On-call escalation', line: 'A page goes to the primary, then to others; if the alert clears, pending pages are dropped.', why: 'Nobody is woken for nothing.', catch: 'Escalation must follow rules, never learned routing.' },
      { title: 'Infrastructure maps', line: 'Machines, groups and routes as one network file: checked, drawn and audited by a run.', why: 'The diagram and the audit are the same file.', catch: 'It describes and probes; provisioning stays the deploy tool’s job.', built: 'agent-neuron-infra' },
    ],
  },
  {
    fit: 'Weak fit',
    line: 'Listed so nobody has to find out the hard way.',
    cases: [
      { title: 'Warehouse robots', line: 'Robots report blocked aisles and hand off tasks.', why: 'Fleet managers do this centrally, and well.', catch: 'Needs neurons spread over machines at a scale the concept does not cover yet.' },
      { title: 'Cost spike watchdog', line: 'Explain a spending jump and propose a fix.', why: 'A scheduled job does it.', catch: 'Spending changes too slowly for staleness to matter.' },
      { title: 'Live captions', line: 'Partial transcripts broadcast to translators, replaced by final ones.', why: 'A fixed pipeline is faster and cheaper.', catch: 'Nothing here needs a graph.' },
      { title: 'Remote flood sensors', line: 'River gauges on patchy radio warn a ranger.', why: 'The real problem is unreliable links.', catch: 'Store-and-forward and duplicates are not what this addresses.' },
    ],
  },
];
