import Image from 'next/image';
import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { PROJECTS, ROLES, type Project } from '@/data/projects';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Everything built on agent-neuron: the engine, a 3D viewer, decision demos, a software factory, infrastructure maps, a stage, a studio and a city.',
  alternates: { canonical: '/projects' },
};

function Card({ p }: { p: Project }) {
  return (
    <article id={p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="scroll-mt-24 overflow-hidden rounded-xl border border-rule bg-panel">
      {p.shot && (
        <div className="border-b border-rule bg-bg">
          <Image src={p.shot.src} alt={p.shot.alt} width={p.shot.width} height={p.shot.height} className="h-auto w-full" sizes="(min-width: 1024px) 560px, 100vw" />
        </div>
      )}
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-mono text-lg font-semibold text-ink">{p.name}</h3>
          <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${p.visibility === 'public' ? 'border-green/50 text-green' : 'border-amber/50 text-amber'}`}>
            {p.visibility === 'public' ? 'open source' : 'private'}
          </span>
        </div>
        <p className="prose-an mt-2 font-medium text-ink"><Md text={p.line} /></p>
        <p className="prose-an mt-3 text-sm leading-relaxed text-ink-soft"><Md text={p.purpose} /></p>
        <h4 className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">What it shows</h4>
        <ul className="prose-an mt-2 space-y-1.5 text-sm text-ink-soft">
          {p.shows.map((s) => (
            <li key={s} className="flex gap-2"><span aria-hidden className="text-green">›</span><span><Md text={s} /></span></li>
          ))}
        </ul>
        {p.run && <CodeBlock code={{ lang: 'sh', body: p.run }} />}
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
          {p.watch && <a href={p.watch.href} className="text-green hover:text-ink">Watch: {p.watch.label} &rarr;</a>}
          {p.repo && <a href={p.repo} className="text-cyan hover:text-ink">GitHub &rarr;</a>}
          {p.lab && <a href={p.lab.href} className="text-ink-soft hover:text-green">Read: {p.lab.label} &rarr;</a>}
          {!p.repo && <span className="text-ink-soft">Not public: described here for what it is for.</span>}
        </p>
      </div>
    </article>
  );
}

export default function Projects() {
  const roles = Object.keys(ROLES) as Project['role'][];
  return (
    <>
      <PageHead kicker="Showcase" title="What has been built on it">
        <p>
          One engine and a family of projects around it, each asking what a network file is good for: deciding together, drawing a run, building
          software, mapping infrastructure, telling a story, running a city. Open-source projects link to their code; private ones are described for
          what they are for.
        </p>
      </PageHead>
      <div className="mx-auto max-w-6xl space-y-16 px-5 py-14">
        {roles.map((r) => (
          <section key={r} aria-labelledby={`role-${r}`}>
            <h2 id={`role-${r}`} className="text-2xl font-semibold tracking-tight sm:text-3xl">{ROLES[r].title}</h2>
            <p className="mt-2 text-ink-soft">{ROLES[r].line}</p>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {PROJECTS.filter((p) => p.role === r).map((p, i, all) => (
                <div key={p.name} className={all.length % 2 === 1 && i === all.length - 1 ? 'lg:col-span-2' : undefined}><Card p={p} /></div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
