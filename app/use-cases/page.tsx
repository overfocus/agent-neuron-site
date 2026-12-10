import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Md } from '@/components/Md';
import { COMMON, FITS } from '@/data/useCases';

export const metadata: Metadata = {
  title: 'Use cases',
  description: 'Where an agent-neuron network fits, ranked honestly: strong fits, moderate fits where existing tools already do most of it, and weak fits where something else is better.',
  alternates: { canonical: '/use-cases' },
};

const TONE = { 'Strong fit': 'text-green border-green/50', 'Moderate fit': 'text-cyan border-cyan/50', 'Weak fit': 'text-amber border-amber/50' } as const;

export default function UseCases() {
  return (
    <>
      <PageHead kicker="Use cases" title="Where it fits, and where it does not">
        <p>Ranked by how well each fits the idea, not by how big the market is, and each one says where a central router, a pipeline or an existing tool would do as well. Every name and every number is invented.</p>
      </PageHead>
      <div className="mx-auto max-w-6xl space-y-16 px-5 py-14">
        <section aria-labelledby="common" className="rounded-xl border border-rule bg-panel p-6 sm:p-8">
          <h2 id="common" className="text-xl font-semibold">What the best fits have in common</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {COMMON.map((c) => (
              <li key={c} className="flex gap-2.5 text-ink-soft"><span aria-hidden className="text-green">›</span>{c}</li>
            ))}
          </ul>
        </section>
        {FITS.map((f) => (
          <section key={f.fit} aria-labelledby={f.fit}>
            <div className="flex flex-wrap items-baseline gap-4">
              <h2 id={f.fit} className="text-2xl font-semibold tracking-tight sm:text-3xl">{f.fit}</h2>
              <p className="text-ink-soft">{f.line}</p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {f.cases.map((c) => (
                <article key={c.title} className={`rounded-xl border-l-2 border-rule bg-panel p-5 ${TONE[f.fit].split(' ')[1]}`}>
                  <h3 className="font-semibold text-ink">{c.title}</h3>
                  <p className="prose-an mt-2 text-sm leading-relaxed text-ink-soft"><Md text={c.line} /></p>
                  <p className="prose-an mt-3 text-sm"><span className={`font-mono text-xs ${TONE[f.fit].split(' ')[0]}`}>Why · </span><span className="text-ink-soft"><Md text={c.why} /></span></p>
                  {c.catch && <p className="prose-an mt-1.5 text-sm"><span className="font-mono text-xs text-amber">Catch · </span><span className="text-ink-soft"><Md text={c.catch} /></span></p>}
                  {c.built && <p className="prose-an mt-3 font-mono text-xs text-green">Built: <Md text={c.built} /></p>}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
