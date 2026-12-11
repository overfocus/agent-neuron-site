import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { Viewer } from '@/components/viewer/Viewer';
import { STEPS } from '@/data/tutorial';

export const metadata: Metadata = {
  title: 'Tutorial',
  description:
    'Build a small agent-neuron network a step at a time: a neuron as a program, a network file, agreement by threshold, staleness, an effect, composition, a feed and a person in the loop. Every command was run on the real engine and the output is what it printed.',
  alternates: { canonical: '/tutorial' },
};

const NEED = [
  ['a Rust toolchain', 'for `cargo install`. The engine builds from the standard library alone, so nothing is downloaded.'],
  ['Node 22 or later', 'for the programs in the tutorial. They are plain `.mjs` files with no packages.'],
  ['a terminal', 'and a folder of your own. Every file below is small enough to read on one screen.'],
];

const BUILDS = [
  ['length.mjs · words.mjs', 'two checks'],
  ['judge.mjs', 'the step that waits for both'],
  ['publish.mjs', 'the effect'],
  ['review.network.json', 'the network'],
  ['inputs.jsonl', 'three drafts to feed it'],
];

export default function Tutorial() {
  return (
    <>
      <PageHead kicker="Tutorial · about 25 minutes" title="Build a review network, one rule at a time">
        <p>
          Drafts come in. Two cheap checks look at each one, a judge acts only when both agree, and a publish step writes
          the result and is never interrupted once it starts. You will build that in twelve small steps, watch it run, and
          end with a person deciding one of the steps on a page.
        </p>
      </PageHead>

      <section aria-labelledby="before" className="border-b border-rule bg-panel">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 id="before" className="font-mono text-xs uppercase tracking-[0.18em] text-green">Before you start</h2>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_1fr_1.1fr]">
            <div>
              <h3 className="font-mono text-sm font-semibold text-ink">You need</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                {NEED.map(([what, why]) => (
                  <li key={what}>
                    <span className="font-mono text-green">{what}</span>
                    {' — '}
                    <span className="prose-an"><Md text={why} /></span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-sm font-semibold text-ink">You will write</h3>
              <dl className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                {BUILDS.map(([f, what]) => (
                  <div key={f} className="flex flex-wrap gap-x-3">
                    <dt className="font-mono text-cyan">{f}</dt>
                    <dd>{what}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-ink-soft">Later steps add a composed network, a feed, and one person.</p>
            </div>
            <div>
              <h3 className="font-mono text-sm font-semibold text-ink">How to read this</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Terminal blocks are commands to type; <span className="text-ink">Output</span> blocks are what the engine
                printed on the machine this was written on, verbatim. A step&rsquo;s <span className="text-ink">Check</span>{' '}
                line is the sign it worked; <span className="text-ink">What just happened</span> is the rule behind it.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Every command can be copied with the button on its block. Nothing here is illustrative: each one was run,
                and the pictures are those runs replayed from their traces.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Steps" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-ink-soft">
            {STEPS.length} steps
          </p>
          <ol className="space-y-1 text-sm">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-2.5 rounded px-2 py-1 text-ink-soft no-underline hover:bg-panel hover:text-green">
                  <span className="font-mono text-green-dim">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-rule pt-4 text-xs leading-relaxed text-ink-soft">
            Stuck on a step? <a href="https://github.com/overfocus/agent-neuron/issues" className="text-cyan no-underline hover:underline">Open an issue</a>{' '}
            with the command and what it printed.
          </p>
        </nav>

        <div className="min-w-0 space-y-16">
          {STEPS.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-green">Step {i + 1}</p>
              <h2 id={`${s.id}-h`} className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
              <p className="mt-2 font-mono text-sm text-ink-soft">{s.goal}</p>

              <div className="prose-an mt-4 max-w-3xl space-y-4 leading-relaxed text-ink-soft">
                {s.body.map((p, j) => <p key={j}><Md text={p} /></p>)}
              </div>

              {s.code.map((c, j) => <CodeBlock key={j} code={c} />)}

              {s.check && (
                <div className="mt-5 rounded-lg border-l-2 border-green bg-panel px-4 py-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-green">Check</p>
                  <div className="prose-an mt-1.5 space-y-2 text-sm leading-relaxed text-ink-soft">
                    {s.check.map((p, j) => <p key={j}><Md text={p} /></p>)}
                  </div>
                </div>
              )}

              {s.viewer && (
                <Viewer
                  id={s.viewer.id}
                  className="mt-6"
                  heightClass="h-[320px] sm:h-[400px]"
                  caption={<p><Md text={s.viewer.caption} /></p>}
                />
              )}

              {s.explain && (
                <div className="mt-5 rounded-lg border border-rule bg-panel-2 px-4 py-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan">What just happened</p>
                  <div className="prose-an mt-1.5 space-y-2 text-sm leading-relaxed text-ink-soft">
                    {s.explain.map((p, j) => <p key={j}><Md text={p} /></p>)}
                  </div>
                </div>
              )}

              {(s.spec || s.lab || s.also) && (
                <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
                  {s.spec && <a href={s.spec.href} className="text-cyan hover:text-ink">{s.spec.label} &rarr;</a>}
                  {s.lab && <a href={s.lab.href} className="text-ink-soft hover:text-green">In the series: {s.lab.label} &rarr;</a>}
                  {s.also && <a href={s.also.href} className="text-ink-soft hover:text-green">{s.also.label} &rarr;</a>}
                </p>
              )}
            </section>
          ))}

          <section aria-labelledby="done" className="rounded-xl border border-green/40 bg-panel p-6">
            <h2 id="done" className="text-xl font-semibold tracking-tight">What you have now</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
              One folder of small programs and JSON. No framework, no service, no lock-in: the engine runs this on any
              machine with `neuron-engine` on it, and the network file is the whole architecture.
            </p>
            <ul className="mt-4 grid gap-2 font-mono text-sm text-ink-soft sm:grid-cols-2">
            {[
              'review.network.json — two checks, a judge, an effect',
              'checks.network.json + composed.network.json — the inside',
              'feed.network.json — routing by recipient',
              'human.network.json — a person in the loop',
              'trace.json / events.jsonl — every decision, in order',
            ].map((l) => <li key={l} className="flex gap-2"><span className="text-green">✓</span>{l}</li>)}
            </ul>
            <p className="mt-5 text-sm text-ink-soft">
              Next: <a href="/architecture" className="text-cyan no-underline hover:underline">how the engine runs it</a>,{' '}
              <a href="/spec" className="text-cyan no-underline hover:underline">the spec section by section</a>, or the{' '}
              <a href="/projects" className="text-cyan no-underline hover:underline">projects built on it</a>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
