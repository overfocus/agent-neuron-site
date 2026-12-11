import Link from 'next/link';
import type { Metadata } from 'next';
import { Viewer } from '@/components/viewer/Viewer';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { FACTS, LAB, REPO } from '@/data/site';
import { PROJECTS } from '@/data/projects';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const PILLARS = [
  {
    title: 'Wrap anything',
    body: 'A neuron is any program that reads JSON on stdin and writes JSON on stdout: a shell script, a Python file, a model call, an HTTP API, or a person answering on a page. No library to link.',
  },
  {
    title: 'Rules on the wrapper',
    body: 'Nothing in the middle decides. Each neuron carries its own rules: how many inputs must agree before it acts (`threshold`), when work has gone stale and gets cut (`replaces`), how much it may spend (`cost`), and whether a call can be taken back (`effect`).',
  },
  {
    title: 'A file the team can read',
    body: 'The whole network is one closed JSON file you can diff, review and version in git. The engine checks it before it runs, and every run leaves a trace of exactly which rule fired.',
  },
  {
    title: 'A contract, not a library',
    body: 'A written spec and conformance fixtures any engine must pass. Three engines once passed the same suite, one of them written from the text alone. The Rust engine is the one kept.',
  },
];

const PATHS = [
  { href: '/tutorial', title: 'Tutorial', line: 'Build a small network a step at a time: a neuron, a file, agreement, staleness, an effect, composition.' },
  { href: '/feed', title: 'The feed at scale', line: 'One board, 120 agents, 300 posts: a broadcast against a feed, side by side in the project’s own viewer.' },
  { href: '/architecture', title: 'Architecture', line: 'The model, the seven kinds and twelve options, how the engine’s one loop works, and the ways to run it.' },
  { href: '/spec', title: 'The spec', line: 'A map of SPEC 0.1 section by section, the decision records behind it, and how conformance works.' },
  { href: '/projects', title: 'Projects', line: 'Everything built on it: a 3D viewer, decision demos, a software factory, infrastructure maps, a stage, a city.' },
  { href: '/use-cases', title: 'Use cases', line: 'Where it fits, where it fits less, and where something else is the better tool.' },
];

export default function Home() {
  return (
    <>
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-green">A spec and an engine · version {FACTS.specVersion}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
              Wire programs together. <span className="text-green">Let each one carry its own rules.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              agent-neuron puts any program (a script, a model call, an API, a person) inside the same small wrapper, so they can be wired
              together in any shape. Instead of a central controller deciding what runs, each wrapper decides for itself.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tutorial" className="rounded-md bg-green px-5 py-2.5 font-semibold text-black no-underline hover:bg-white">
                Start the tutorial
              </Link>
              <a href={REPO} className="rounded-md border border-rule px-5 py-2.5 font-semibold text-ink no-underline hover:border-green hover:text-green">
                Read the code
              </a>
            </div>
          </div>
          <Viewer
            id="review"
            hero
            heightClass="h-[280px] sm:h-[320px]"
            caption={
              <p>
                The tutorial&rsquo;s network, replaying a real run: three drafts in, two checks, a judge that acts only when
                both agree, and a publish step that is never cut once it starts. <span className="text-ink">d2</span> is too
                short, <span className="text-ink">d3</span> carries a banned word, so only <span className="text-ink">d1</span>{' '}
                reaches publish. Click any neuron to see what it handled.
              </p>
            }
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What it is</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-xl border border-rule bg-panel p-6">
              <h3 className="font-mono text-base font-semibold text-green">{p.title}</h3>
              <p className="prose-an mt-3 leading-relaxed text-ink-soft"><Md text={p.body} /></p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-rule bg-panel">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">A neuron is five lines</h2>
            <p className="prose-an mt-4 leading-relaxed text-ink-soft">
              Read one JSON value, print one, or print nothing to stay quiet. That is the whole contract for a <code>run</code> neuron.
              The engine starts it once per input, cuts it when its input goes stale, and records what it said.
            </p>
            <p className="prose-an mt-4 leading-relaxed text-ink-soft">
              Long-lived programs speak the same JSON one line at a time (<code>serve</code>). Endpoints are <code>http</code> neurons. People are{' '}
              <code>human</code> neurons on the engine’s desk. A whole network can be one neuron inside another, sealed from outside.
            </p>
            <Link href="/architecture" className="mt-6 inline-block font-mono text-sm text-cyan hover:text-ink">How the engine runs it &rarr;</Link>
          </div>
          <div>
            <CodeBlock
              code={{
                file: 'flag.py',
                lang: 'text',
                body: `import json, sys
alert = json.load(sys.stdin)
if alert.get("severity") == "crit":
    print(json.dumps({"service": alert["service"]}))
# printing nothing is "quiet": nothing is forwarded`,
              }}
            />
            <CodeBlock
              code={{
                lang: 'json',
                body: `{ "id": "hypothesis", "run": ["node", "hypothesis.mjs"],
  "threshold": 2, "within": 500 }`,
              }}
            />
          </div>
        </div>
      </section>

      <section id="watch" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Watch a run</h2>
        <p className="prose-an mt-3 max-w-3xl leading-relaxed text-ink-soft">
          Twelve ants, seven food sources and a nest, with no one in charge. Each ant is its own long-lived process with
          its own response threshold; it forages when the colony is hungry enough for it. The trail is the engine&rsquo;s:
          the nest lays pheromone on the ground it came from, the engine evaporates it, and a return that names no
          destination is routed by the draw. Every number here is from that run.
        </p>
        <Viewer
          id="colony"
          className="mt-6"
          heightClass="h-[420px] sm:h-[520px]"
          caption={
            <p>
              The colony demo from agent-neuron-demos, replayed from its trace. Ants are small and hide their labels until
              you click one; links brighten where the nest has laid pheromone and darken as the engine evaporates it.
            </p>
          }
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="prose-an space-y-4 leading-relaxed text-ink-soft">
            <p>
              The demos are how the project is measured, not only shown: each run asserts its own outcome, and the numbers in the copy come
              from those runs. <span className="text-ink">setup</span> builds the engine and the viewer next to the demos;{' '}
              <span className="text-ink">watch</span> opens the 3D view and runs the demo into it, live.
            </p>
            <p>
              Swap <span className="font-mono text-green">colony</span> for <span className="font-mono text-green">quorum</span>,{' '}
              <span className="font-mono text-green">backlog</span>, <span className="font-mono text-green">spend</span>,{' '}
              <span className="font-mono text-green">refunds</span>, <span className="font-mono text-green">companies</span>,{' '}
              <span className="font-mono text-green">oncall</span> or <span className="font-mono text-green">feed</span>.
            </p>
          </div>
          <CodeBlock
            code={{
              lang: 'sh',
              body: `git clone https://github.com/overfocus/agent-neuron-demos
cd agent-neuron-demos
npm run setup
npm run watch colony`,
            }}
          />
        </div>
        <p className="mt-6 text-sm leading-relaxed text-ink-soft">
          The biggest run on the site is the same viewer on 120 agents:{' '}
          <Link href="/feed" className="text-cyan no-underline hover:underline">
            a broadcast against a feed, side by side &rarr;
          </Link>
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Find your way in</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PATHS.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group block h-full rounded-xl border border-rule p-6 no-underline hover:border-green">
                <span className="font-mono text-sm font-semibold text-ink group-hover:text-green">{p.title} &rarr;</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-soft">{p.line}</span>
              </Link>
            </li>
          ))}
          <li>
            <a href={LAB} className="group block h-full rounded-xl border border-rule p-6 no-underline hover:border-cyan">
              <span className="font-mono text-sm font-semibold text-ink group-hover:text-cyan">The series &rarr;</span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-soft">
                How it was built, one chapter at a time, in the Lab on kevinferron.com: the idea, the demos, the stage, the studio, the city.
              </span>
            </a>
          </li>
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-8">
        <div className="grid gap-px overflow-hidden rounded-xl border border-rule bg-rule sm:grid-cols-4">
          {[
            [String(FACTS.fixtures), 'conformance fixtures'],
            [String(FACTS.decisions), 'decision records'],
            [String(PROJECTS.length), 'projects built on it'],
            ['0', 'dependencies in the engine'],
          ].map(([n, l]) => (
            <div key={l} className="bg-bg p-6">
              <p className="font-mono text-3xl font-semibold text-green">{n}</p>
              <p className="mt-1 text-sm text-ink-soft">{l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-soft">As of {FACTS.asOf}. “0 dependencies”: the engine builds from the Rust standard library alone.</p>
      </section>
    </>
  );
}
