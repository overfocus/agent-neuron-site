import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { REPO, specAnchor } from '@/data/site';

export const metadata: Metadata = {
  title: 'Architecture',
  description: 'How agent-neuron is put together: the network file, the seven kinds of neuron, twelve options, how a signal moves, the Rust engine’s one loop, and the ways to run it.',
  alternates: { canonical: '/architecture' },
};

const KINDS = [
  ['source', 'none', 'Where inputs enter. A producer outside the network injects payloads here.'],
  ['run', 'a command', 'Level 0: one process per call. JSON in on stdin, JSON out on stdout, exit code.'],
  ['serve', 'a command', 'Level 1: one long-lived process speaking JSON lines; says `ready` with how many calls it takes at once.'],
  ['http', 'a URL', 'One request per call.'],
  ['human', 'a person', 'Answered on the engine’s desk, a local page, with who and why recorded.'],
  ['network', 'a network file', 'Composed: a whole network as one neuron. Input to `entry`, the first reply of `exit` out, the inside sealed.'],
  ['neuron', 'a neuron file', 'A neuron described in a file of its own, with its own settings; the using entry may narrow it or add `args`.'],
];

const OPTIONS = [
  ['threshold', 'Act when this many distinct senders have each sent an input on one trace.'],
  ['within', 'How long a held input waits for its partners (default 10 s, at most a day).'],
  ['maxHops', 'Refuse inputs that have travelled too far; `check` refuses a loop with no limit on it.'],
  ['timeout', 'The longest a call may run (default 30 s; a person gets up to a day).'],
  ['env', 'The environment variable names passed through. Everything else is withheld.'],
  ['cwd', 'The working directory.'],
  ['cost', 'What one call reserves from the trace’s `budget`, and the most it may consume.'],
  ['effect', 'A started call is never cut by staleness; a crash is `unknown`, not `error`.'],
  ['may', 'What the program may touch: hosts to connect to, addresses to listen on, paths to read and write.'],
  ['retry', 'A failed call starts again, `times` times, `wait` apart.'],
  ['maxInflight', 'Calls at once for this neuron; the rest wait in arrival order.'],
  ['each', 'The answer is an array; each item goes on as its own signal.'],
];

const FLOW = [
  ['Inject', 'A producer puts `{at, source, payload, replaces?, budget?}` into a source. The engine makes a root signal: a new trace, hops 0.'],
  ['Deliver', 'The signal goes along every outgoing link of its sender (or to the neurons a reply names in `to`).'],
  ['Admit', 'At the receiving neuron, in order: `maxHops`, then staleness (a newer input on the same `replaces` key cuts older work), then `threshold` (hold until enough distinct senders agree).'],
  ['Call', 'The engine reserves `cost` from the trace’s budget, waits for room under `maxInflight`, and starts the program.'],
  ['Outcome', 'Exactly one: an answer, quiet, an error (with a code: exit, timeout, junk, budget, inner, …), or `unknown` for an effect whose outcome cannot be known.'],
  ['Forward', 'An answer goes on along the neuron’s links as a new signal on the same trace, with `cause` pointing at the answer. Quiet and errors forward nothing.'],
  ['Finish', 'When a trace has nothing waiting, held or running, the engine writes `finished`. The trace file is the record; the engine keeps no store between runs.'],
];

const MODES = [
  ['batch', 'neuron-engine run net.json --inputs in.jsonl --trace out.json', 'Inputs arrive at their `at` times; the run ends when nothing is left; the trace is written at the end.'],
  ['live', 'neuron-engine run net.json --inputs - --stream events.jsonl', 'Lines on stdin are injected as they are read; events stream out as they happen.'],
  ['hosted', 'neuron-engine peer --listen … --network net.json', 'A network served over the wire to other engines; it never ends on its own.'],
  ['mcp', 'neuron-engine mcp', 'An MCP server whose tools include check_network, describe_network, run_network, start_run, poll_run and read_trace. `--listen` serves it over Streamable HTTP.'],
  ['conform', 'neuron-engine conform spec/fixtures', 'Runs the fixtures on a scripted host with virtual time. This is how an engine proves it implements the spec.'],
];

const SURFACES = [
  ['The trace', 'Every event of a run, in a fixed order the spec defines: signal, answer, quiet, error, unknown, drop (with a reason and a phase), note, finished.'],
  ['The live stream', 'The same events, as they happen, to a file or a pipe. Neuron Space, the stage and the city are all drawn from it.'],
  ['The desk', 'A local page where `human` neurons are answered. Grants say who may answer what; each answer is recorded with who and why.'],
  ['Peers', 'Newline JSON over TCP with a token handshake. A placement file sends a neuron’s calls to another machine; a cancel is a wire cancel.'],
  ['MCP', 'Agents check, describe and run networks themselves, and read traces as resources. A run may mount MCP servers for its neurons (decision 0027).'],
];

const FILES = [
  ['engine.rs', 'The Engine: nodes, work, signals, a heap of wake-ups, and every rule.'],
  ['host.rs', 'The real host: process groups, reader threads, one queue of events.'],
  ['net.rs · check.rs', 'Parsing and validating network and neuron files; the `check` command.'],
  ['run.rs', 'The `run` command: options, inputs, the live producer.'],
  ['desk.rs', 'The page for human neurons, and grants.'],
  ['peers.rs', 'The wire: the driver side and the worker side.'],
  ['confine.rs · proxy.rs', 'A sandbox profile from `may`, and a loopback proxy for named hosts (macOS).'],
  ['mcp.rs · trace.rs', 'The MCP server; the trace file and the stream.'],
  ['runner.rs · fixture.rs', 'The conformance runner: a scripted host with virtual time.'],
];

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="scroll-mt-24 text-2xl font-semibold tracking-tight sm:text-3xl">{children}</h2>;
}

export default function Architecture() {
  return (
    <>
      <PageHead kicker="Architecture" title="Three layers: a file, an engine, and what it shows you">
        <p>
          You write a network file. The engine checks it, runs real processes for its neurons, and enforces each neuron’s rules. What happened comes
          back as a trace, a live stream, a page for people, and an MCP server for agents.
        </p>
      </PageHead>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-14">
        <section aria-labelledby="layers">
          <H2 id="layers">The shape</H2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {[
              ['1 · The network file', 'Closed JSON, version 0: `neurons`, `links`, and optionally `entry`, `exit` and a `budget`. Values are literals. It is the contract between you and any engine.', 'text-green'],
              ['2 · The engine', 'One Rust binary, `neuron-engine`, standard library only. It plants the network, starts and kills processes, holds the rules, and writes every event in a defined order.', 'text-cyan'],
              ['3 · The surfaces', 'The trace and live stream (for viewers), the desk (for people), peers (for other machines), and MCP (for agents).', 'text-amber'],
            ].map(([t, b, c]) => (
              <div key={t} className="rounded-xl border border-rule bg-panel p-6">
                <h3 className={`font-mono text-sm font-semibold ${c}`}>{t}</h3>
                <p className="prose-an mt-3 text-sm leading-relaxed text-ink-soft"><Md text={b} /></p>
              </div>
            ))}
          </div>
          <div className="prose-an mt-6 max-w-3xl leading-relaxed text-ink-soft">
            <p>
              What it deliberately is not: a harness (the thing inside a neuron is its own world; a coding agent is just one more program), and not a
              planner. A “brain” that breaks a task down would sit one level above the engine as a compiler: task in, network file out, then an ordinary
              run. Nothing in the middle of a run arbitrates.
            </p>
          </div>
        </section>

        <section aria-labelledby="kinds">
          <H2 id="kinds">Seven kinds of neuron</H2>
          <p className="mt-3 max-w-3xl text-ink-soft">Every neuron has an <span className="font-mono text-green">id</span>, a description, and exactly one kind.</p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-rule">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-panel-2 font-mono text-xs uppercase tracking-wider text-ink-soft">
                <tr><th className="px-4 py-3">Kind</th><th className="px-4 py-3">Wraps</th><th className="px-4 py-3">Contract</th></tr>
              </thead>
              <tbody>
                {KINDS.map(([k, w, c]) => (
                  <tr key={k} className="border-t border-rule">
                    <td className="px-4 py-3 font-mono text-green">{k}</td>
                    <td className="px-4 py-3 text-ink-soft">{w}</td>
                    <td className="prose-an px-4 py-3 text-ink-soft"><Md text={c} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="options">
          <H2 id="options">Twelve options, set per neuron</H2>
          <p className="mt-3 max-w-3xl text-ink-soft">
            The options are the rules a wrapper carries. The list is kept short on purpose: an option beats a method, and a default that does nothing
            beats a setting everyone has to learn.
          </p>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {OPTIONS.map(([o, m]) => (
              <div key={o} className="bg-bg p-5">
                <dt className="font-mono text-sm text-green">{o}</dt>
                <dd className="prose-an mt-1.5 text-sm leading-relaxed text-ink-soft"><Md text={m} /></dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            Full types and defaults: <a className="text-cyan underline" href={specAnchor('2.4 Options')}>SPEC 2.4</a>. Descriptive fields such as{' '}
            <span className="font-mono">at</span> (where a drawing puts a neuron) are outside the options and never change what the engine does.
          </p>
        </section>

        <section aria-labelledby="flow">
          <H2 id="flow">How a signal moves</H2>
          <ol className="mt-8 space-y-0">
            {FLOW.map(([t, b], i) => (
              <li key={t} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7">
                {i < FLOW.length - 1 && <span aria-hidden className="absolute left-[1.2rem] top-10 h-[calc(100%-2.5rem)] w-px bg-rule" />}
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-green font-mono text-sm text-green">{i + 1}</span>
                <div className="pt-1.5">
                  <h3 className="font-mono font-semibold">{t}</h3>
                  <p className="prose-an mt-1 max-w-3xl leading-relaxed text-ink-soft"><Md text={b} /></p>
                </div>
              </li>
            ))}
          </ol>
          <p className="prose-an max-w-3xl text-ink-soft">
            Every signal carries an <code>id</code>, its <code>trace</code> (the id of the first signal of its chain), <code>hops</code>, and when set{' '}
            <code>replyTo</code>, <code>cause</code> and <code>replaces</code>. The engine sets all of them; programs never do.
          </p>
        </section>

        <section aria-labelledby="engine">
          <H2 id="engine">Inside the engine: one loop</H2>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <div className="prose-an space-y-4 leading-relaxed text-ink-soft">
              <p>
                The rule the whole engine follows: <strong className="text-ink">nothing blocks on a process</strong>. Reader threads stamp everything
                a program writes and post it into one queue. The engine’s loop takes one event at a time (a line from a process, a process ending, a
                desk answer, an injected input, a timer) and applies the rules.
              </p>
              <p>
                A cut is a sequence, not a flag: a cancel note, SIGTERM to the process group, a two-second grace, SIGKILL, then the budget is settled.
                An effect that has started is never cut by staleness.
              </p>
              <p>
                The same Engine runs under two hosts: the real one, with processes and a clock, and a scripted one with virtual time for the
                conformance fixtures. That is what makes timing rules testable to the millisecond.
              </p>
            </div>
            <CodeBlock
              code={{
                lang: 'text',
                body: `real_step:
  tidy
  wait  min(next wake-up, deadline) on the host queue
  then  host event (L0Done, L1Line, HttpDone, Desk, Inject, …)
     or wake-up    (CallTimeout, Within, L1Reply, ReadyAt, …)
  then  give back places, start what now has room`,
              }}
            />
          </div>
          <div className="mt-8 overflow-hidden rounded-xl border border-rule">
            <p className="border-b border-rule bg-panel-2 px-4 py-2.5 font-mono text-xs text-ink-soft">rust-engine/src</p>
            <dl className="divide-y divide-rule">
              {FILES.map(([f, d]) => (
                <div key={f} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
                  <dt className="font-mono text-sm text-cyan">{f}</dt>
                  <dd className="prose-an text-sm text-ink-soft"><Md text={d} /></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="modes">
          <H2 id="modes">Ways to run it</H2>
          <p className="mt-3 max-w-3xl text-ink-soft">
            Each mode is one command against a network file. The tutorial runs the first two end to end, with the output they print;
            everything below the command is the engine&rsquo;s, not a wrapper&rsquo;s.
          </p>
          <div className="mt-6 space-y-4">
            {MODES.map(([m, cmd, d]) => (
              <div key={m} className="grid gap-3 rounded-xl border border-rule p-5 lg:grid-cols-[7rem_1fr]">
                <p className="font-mono text-sm font-semibold text-green">{m}</p>
                <div>
                  <p className="overflow-x-auto whitespace-nowrap rounded bg-panel px-3 py-2 font-mono text-[13px]">{cmd}</p>
                  <p className="prose-an mt-2 text-sm text-ink-soft"><Md text={d} /></p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="surfaces">
          <H2 id="surfaces">What a run shows you</H2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SURFACES.map(([t, b]) => (
              <div key={t} className="rounded-xl border border-rule bg-panel p-5">
                <h3 className="font-mono text-sm font-semibold text-cyan">{t}</h3>
                <p className="prose-an mt-2 text-sm leading-relaxed text-ink-soft"><Md text={b} /></p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            A denser map for whoever needs to find the right function: <a className="text-cyan underline" href={`${REPO}/blob/main/docs/ARCHITECTURE.md`}>docs/ARCHITECTURE.md</a>.
          </p>
        </section>
      </div>
    </>
  );
}
