import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { STEPS } from '@/data/tutorial';

export const metadata: Metadata = {
  title: 'Tutorial',
  description: 'Build a small agent-neuron network a step at a time: a neuron as a program, a network file, agreement by threshold, staleness, an effect, and a composed neuron. Every command run on the real engine.',
  alternates: { canonical: '/tutorial' },
};

export default function Tutorial() {
  return (
    <>
      <PageHead kicker="Tutorial · about 20 minutes" title="Build a review network, one rule at a time">
        <p>
          Drafts come in. Two cheap checks look at each one, a judge acts only when both agree, and a publish step writes the result, and is never
          interrupted once it starts. Every file and command below was run on the engine, and the output shown is what it printed.
        </p>
      </PageHead>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Steps" className="lg:sticky lg:top-24 lg:self-start">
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
        </nav>

        <div className="min-w-0 space-y-16">
          {STEPS.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-green">Step {i + 1}</p>
              <h2 id={`${s.id}-h`} className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
              <div className="prose-an mt-4 max-w-3xl space-y-4 leading-relaxed text-ink-soft">
                {s.body.map((p, j) => <p key={j}><Md text={p} /></p>)}
              </div>
              {s.code.map((c, j) => <CodeBlock key={j} code={c} />)}
              {s.after && (
                <div className="prose-an max-w-3xl space-y-4 leading-relaxed text-ink-soft">
                  {s.after.map((p, j) => <p key={j}><Md text={p} /></p>)}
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
        </div>
      </div>
    </>
  );
}
