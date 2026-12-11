import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { DECISIONS_URL, FACTS, FIXTURES_URL, REPO, SCHEMA_URL, SPEC_URL, specAnchor } from '@/data/site';

export const metadata: Metadata = {
  title: 'The spec',
  description: 'A map of the agent-neuron specification, version 0.1: each section in a line, the decision records behind it, and how conformance fixtures pin every rule.',
  alternates: { canonical: '/spec' },
};

const SECTIONS: { n: string; heading: string; kind: 'normative' | 'informative'; line: string }[] = [
  { n: '0', heading: '0. Quick start for neuron authors (informative)', kind: 'informative', line: 'Everything a program inside a neuron needs to know, on one screen: level 0 and level 1, and the rules you will hit.' },
  { n: '1', heading: '1. Terms (informative)', kind: 'informative', line: 'Neuron, program, source, payload, signal, link, reply, forward, chain, work, call, instance.' },
  { n: '2', heading: '2. The network file (normative)', kind: 'normative', line: 'The closed schema: top level, a neuron, the kinds, the options, links, composed neurons and sealing, `check`, confinement, the neuron file.' },
  { n: '3', heading: '3. The neuron contract (normative)', kind: 'normative', line: 'Level 0 (`run`), level 1 (`serve`: hello, ready, slots, cancel, ping), `http`, and `human`.' },
  { n: '4', heading: '4. Routing (normative)', kind: 'normative', line: 'Injection, delivery, reply, forward, and the ground: trails kept per place that strengthen and evaporate.' },
  { n: '5', heading: '5. Threshold, hops and staleness (normative)', kind: 'normative', line: 'The order of checks at a delivery, agreement by distinct senders, loop limits, and how newer work cuts older.' },
  { n: '6', heading: '6. Failures and event order (normative)', kind: 'normative', line: 'Every way a call can fail and its code, and the exact order events are written in, so two engines agree byte for byte.' },
  { n: '7', heading: '7. The trace (normative)', kind: 'normative', line: 'The header and the events: the record of a run, and the only thing kept after it.' },
  { n: '8', heading: '8. Conformance (normative)', kind: 'normative', line: 'What a fixture is, virtual time, how ids are normalised, a worked fixture, the observer rule.' },
  { n: '9', heading: '9. Observers (normative)', kind: 'normative', line: 'Who may watch a run and what watching may not change, and the live stream.' },
  { n: '10', heading: '10. Budgets (normative)', kind: 'normative', line: 'One pool per trace: reserve at a call’s start, commit at its end, refuse before starting what cannot be paid for.' },
  { n: '11', heading: '11. Effects (normative)', kind: 'normative', line: 'Calls that change the world: never cut once started, `unknown` when nobody can tell, and how to reconcile.' },
];

const APPENDICES = ['A. Walk-through: one alert', 'B. Out of version 0.1', 'C. The engine in this repository', 'D. A page for human neurons', 'E. Where each rule lives'];

/** The decision records, in order: number, file slug, a short title. From docs/decisions/ on 2026-12-10 (0028 included). */
const DECISIONS: [string, string, string][] = [
  ['0001', 'spec-v0', 'Specification version 0'],
  ['0002', 'alert-storm-mapping', 'The alert storm as a network file'],
  ['0003', 'trace-compatibility', 'Trace v1 and the specification'],
  ['0004', 'conformance-fixtures', 'The conformance fixtures'],
  ['0005', 'rust-engine-experiment', 'The Rust engine experiment'],
  ['0006', 'budgets', 'Budgets and the finished event'],
  ['0007', 'effects-and-the-live-stream', 'Effects, unknown, and the live stream'],
  ['0008', 'human-neurons-on-a-page', 'Human neurons on a page'],
  ['0009', 'rust-engine', 'The Rust engine, the second complete engine'],
  ['0010', 'the-desk-at-a-table', 'The desk at a table: grants, choices, the record'],
  ['0011', 'descriptive-fields-and-at', 'Descriptive fields, and at'],
  ['0012', 'the-ground', 'The ground'],
  ['0013', 'p2p', 'Peer-to-peer'],
  ['0014', 'engine-lifecycle-audit', 'The engine’s lifecycle audit'],
  ['0015', 'durable-run-state', 'Durable run state: the journal'],
  ['0016', 'the-self-describing-neuron', 'The self-describing neuron, and may'],
  ['0017', 'the-cut-a-link-carries-and-readiness', 'The cut a link carries, and readiness'],
  ['0018', 'confining-a-program-to-its-may', 'Confining a program to its may'],
  ['0019', 'the-neuron-file', 'The neuron file'],
  ['0020', 'one-loop-fed-from-outside', 'One loop, fed from outside'],
  ['0021', 'a-limit-on-calls-at-once', 'A limit on calls at once'],
  ['0022', 'what-a-swarm-needs', 'What a swarm needs'],
  ['0023', 'one-engine', 'One engine'],
  ['0024', 'a-join-that-waits-on-a-person', 'A join that waits on a person'],
  ['0025', 'the-trace-carries-at', 'The trace carries at'],
  ['0026', 'what-crosses-a-link', 'What crosses a link'],
  ['0027', 'a-run-may-mount-mcp-servers', 'A run may mount MCP servers'],
  ['0028', 'a-feed-per-neuron', 'A feed per neuron'],
];

const FIXTURE_AREAS = ['routing', 'threshold', 'staleness', 'hops', 'composed', 'failures', 'ordering', 'runend', 'level1', 'observer', 'stream', 'budget', 'effect', 'human', 'ground', 'descriptive', 'may', 'neuronfile', 'maxinflight', 'each', 'retry'];

export default function Spec() {
  return (
    <>
      <PageHead kicker={`SPEC · version ${FACTS.specVersion}`} title="A written contract any engine can be checked against">
        <p>
          The spec says what a network file may contain, what a program inside a neuron must do, and exactly what an engine does with it, down to
          the order of events. Each section is marked normative (rules) or informative (no rules). The reasons live in decision records, not in the spec.
        </p>
      </PageHead>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-14">
        <section aria-labelledby="map">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="map" className="text-2xl font-semibold tracking-tight sm:text-3xl">The map</h2>
            <a href={SPEC_URL} className="font-mono text-sm text-cyan hover:text-ink">Read SPEC.md in full &rarr;</a>
          </div>
          <ol className="mt-8 divide-y divide-rule overflow-hidden rounded-xl border border-rule">
            {SECTIONS.map((s) => (
              <li key={s.n}>
                <a href={specAnchor(s.heading)} className="group grid grid-cols-[3rem_1fr] gap-3 px-5 py-4 no-underline hover:bg-panel sm:grid-cols-[3rem_1fr_8rem]">
                  <span className="font-mono text-lg text-green">{s.n}</span>
                  <span>
                    <span className="font-semibold text-ink group-hover:text-green">{s.heading.replace(/^\d+\. /, '').replace(/ \((normative|informative)\)$/, '')}</span>
                    <span className="prose-an mt-1 block text-sm leading-relaxed text-ink-soft">
                      {s.line.split(/(`[^`]+`)/g).map((p, i) => (p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p))}
                    </span>
                  </span>
                  <span className={`hidden self-start justify-self-end rounded-full border px-2.5 py-0.5 font-mono text-[11px] sm:inline ${s.kind === 'normative' ? 'border-green/50 text-green' : 'border-rule text-ink-soft'}`}>
                    {s.kind}
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-ink-soft">
            Appendices (informative): {APPENDICES.join(' · ')}. The schema: <a className="text-cyan underline" href={SCHEMA_URL}>spec/network.schema.json</a>.
          </p>
        </section>

        <section aria-labelledby="principles" className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="principles" className="text-2xl font-semibold tracking-tight sm:text-3xl">How the spec is kept</h2>
            <ul className="prose-an mt-6 space-y-4 leading-relaxed text-ink-soft">
              <li><strong className="text-ink">One change, one commit.</strong> A change to the rules is one commit to SPEC.md, the schema and the fixtures together.</li>
              <li><strong className="text-ink">The schema is closed.</strong> An engine must reject any field it does not list. Values are literals: no <code>{'${...}'}</code>, no templating, no expressions.</li>
              <li><strong className="text-ink">Fixtures are the contract.</strong> A fixture changes only with the spec text it pins, and its expected events are never edited to make a test pass.</li>
              <li><strong className="text-ink">The interface stays small.</strong> An option is preferred to a method, and a default that does nothing to a setting everyone has to learn. Twelve options so far, under a budget the spec states.</li>
              <li><strong className="text-ink">Decisions are written down.</strong> Every change that shapes the contract starts as a decision record with its options and a recommendation.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Conformance</h2>
            <p className="prose-an mt-6 leading-relaxed text-ink-soft">
              A fixture is a folder: a network file, a script that stands in for every program (answer this input after 20 ms, crash, hang, print
              junk), and the events an engine must write, in order, on virtual time. {FACTS.fixtures} of them, across {FIXTURE_AREAS.length} areas. The
              worked fixture from section 8.4: <code>s</code> → <code>a</code> → <code>b</code>, <code>a</code> answers after 10 ms, <code>b</code> is
              quiet after 5.
            </p>
            <CodeBlock
              code={{
                file: 'routing/chain-forward-with-cause · expect',
                lang: 'json',
                body: `{"type":"signal","t":0,"id":"#1","from":"s","to":["a"],"trace":"#1","hops":0,"replaces":"k",…}
{"type":"answer","t":10,"id":"#2","from":"a","to":["s"],"trace":"#1","replyTo":"#1","hops":1,…}
{"type":"signal","t":10,"id":"#3","from":"a","to":["b"],"trace":"#1","cause":"#2","hops":2,…}
{"type":"quiet","t":15,"id":"#4","from":"b","to":["a"],"trace":"#1","replyTo":"#3","hops":3}`,
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              {FIXTURE_AREAS.map((a) => (
                <a key={a} href={`${FIXTURES_URL}/${a}`} className="rounded-full border border-rule px-2.5 py-0.5 font-mono text-xs text-ink-soft no-underline hover:border-green hover:text-green">{a}</a>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              The proof that the text stands on its own: a TypeScript reference engine, a Python engine written from the spec alone, and the Rust
              engine all passed the same fixtures. Decision 0023 kept only the Rust one.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-ink-soft">
              Run them yourself: the fixtures start no processes and run on a virtual clock, so the whole suite takes seconds. The last line is
              the count on this page, measured rather than quoted.
            </p>
            <CodeBlock
              code={{
                lang: 'sh',
                body: `git clone https://github.com/overfocus/agent-neuron && cd agent-neuron\ncargo build --release --manifest-path rust-engine/Cargo.toml\nrust-engine/target/release/neuron-engine conform spec/fixtures`,
              }}
            />
            <CodeBlock code={{ lang: 'out', body: `354 passed, 0 failed, 0 pending` }} />
          </div>
        </section>

        <section aria-labelledby="decisions">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="decisions" className="text-2xl font-semibold tracking-tight sm:text-3xl">{DECISIONS.length} decisions, in order</h2>
            <a href={DECISIONS_URL} className="font-mono text-sm text-cyan hover:text-ink">All decision records &rarr;</a>
          </div>
          <p className="mt-3 max-w-3xl text-ink-soft">
            The history of the contract, from the first version on 2026-11-03 to a feed per neuron on 2026-12-10. Each one records the
            question, the options, what was chosen and why.
          </p>
          <ol className="mt-8 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {DECISIONS.map(([n, slug, t]) => (
              <li key={n}>
                <a href={`${REPO}/blob/main/docs/decisions/${n}-${slug}.md`} className="group flex gap-3 rounded px-2 py-1.5 no-underline hover:bg-panel">
                  <span className="font-mono text-sm text-green-dim group-hover:text-green">{n}</span>
                  <span className="text-sm text-ink-soft group-hover:text-ink">{t}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
