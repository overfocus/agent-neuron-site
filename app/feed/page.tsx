import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CodeBlock } from '@/components/CodeBlock';
import { Md } from '@/components/Md';
import { EmbeddedViewer } from '@/components/EmbeddedViewer';

export const metadata: Metadata = {
  title: 'The feed, at scale',
  description:
    'The same 240 posts and 120 identical agents, twice: every post to every agent, then a feed that names a few. The project’s own 3D viewer replays both runs side by side, from their traces.',
  alternates: { canonical: '/feed' },
};

const SHAPES = [
  ['A dot is a post', 'It flies into the board in its topic’s colour, then out to the agents the board named. A take comes back brighter; a pass is a short grey bounce.'],
  ['A spoke is a decision', 'The board decides once per post; each agent’s ring is its recent activity, so a busy agent stays lit while an idle one fades.'],
  ['Clusters are specialists', 'An agent warms toward the topics it takes and drifts toward that topic’s place on the sphere. The 120 agents are one program; only their records differ.'],
  ['Follow one post', '“Follow a post” slows the run down and plays a single post’s story: where it went, who took it, what each decision was made on. Click an agent to inspect it.'],
];

const NUMBERS: [string, string, string][] = [
  ['decisions', '36,000', '1,200'],
  ['shown to each agent', '300', '10'],
  ['takes (agent answers)', '13,955', '927'],
  ['passes (agent quiet)', '22,045', '273'],
  ['items taken twice or more', '300', '288'],
  ['items nobody took', '0', '1'],
  ['top-topic share', '25%', '84% (chance 13%)'],
];

export default function Feed() {
  return (
    <>
      <PageHead kicker="Live run · from agent-neuron-demos" title="One board, 120 agents: a broadcast against a feed">
        <p>
          The same 240 posts, the same 120 identical agents, two routings side by side. On the left every post goes to
          every agent; on the right each post goes to the three with the best record on its topic, plus one at random.
          Both are real runs: the viewer is Neuron Space, the project’s own 3D view, built as a static app and playing
          each run’s kept trace.
        </p>
      </PageHead>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <EmbeddedViewer
          title="Neuron Space: the broadcast and the feed, playing side by side"
          src="/viewer/index.html?scenario=/scenes/feed-120.json.gz&side=/scenes/broadcast-120.json.gz&autoplay=0"
          compactSrc="/viewer/index.html?scenario=/scenes/feed-120.json.gz&autoplay=0"
        />
        <p className="mt-3 hidden text-sm leading-relaxed text-ink-soft sm:block">
          Two panes, one clock. The broadcast is still deciding at 10 seconds; the feed is done at 1.5. Drag to orbit,
          scroll to zoom, use the timeline to scrub or replay at up to 30×. The viewer starts when it scrolls into view.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:hidden">
          On a phone this plays the feed alone — 1,200 decisions, 10 posts shown to each agent. The table below is
          both runs, and the desktop view puts them side by side.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-4">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Read the picture</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {SHAPES.map(([t, b]) => (
            <div key={t} className="rounded-xl border border-rule bg-panel p-5">
              <h3 className="font-mono text-sm font-semibold text-green">{t}</h3>
              <p className="prose-an mt-2 text-sm leading-relaxed text-ink-soft"><Md text={b} /></p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What the two runs counted</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft">
          The viewer’s panel and this table are the same numbers, read off the runs: they are the viewer’s own count of
          what each trace says. Both runs have 120 agents and 240 posts over the same eight topics.
        </p>
        <div className="mt-6 overflow-x-auto rounded-xl border border-rule">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-panel-2 font-mono text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-normal">this run</th>
                <th className="px-4 py-3 font-normal text-amber">broadcast</th>
                <th className="px-4 py-3 font-normal text-green">feed</th>
              </tr>
            </thead>
            <tbody>
              {NUMBERS.map(([k, a, b]) => (
                <tr key={k} className="border-t border-rule">
                  <td className="px-4 py-2.5 text-ink-soft">{k}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{a}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-green">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          The feed makes 1,200 decisions and an agent takes 927 of them; the broadcast makes 36,000 and takes 13,955,
          and every one of its posts is done twice or more. The last row is the one to look at: on the right, identical
          agents have become specialists — 84% of an agent’s takes on one topic, where chance is 13%.
        </p>
      </section>

      <section className="border-y border-rule bg-panel">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Why a feed is one field</h2>
            <div className="prose-an mt-4 space-y-4 leading-relaxed text-ink-soft">
              <p>
                An answer goes along every outgoing link. A board linked to a hundred agents therefore shows every post
                to all hundred, and many of them do the same work: that is the left pane.
              </p>
              <p>
                An answer may instead name <code>to</code>, a few of its links, and then only those see it. That is the
                whole change, and it is not a new engine feature: the board decides who sees what, the engine routes it,
                and the trace records it. The reasoning is <span className="text-ink">decision 0028</span>, which
                measured this exact comparison and kept the pattern — no new engine feature, and nothing central
                deciding who sees what.
              </p>
              <p>
                The feed here shows each post to the three agents with the best record on its topic plus one at random,
                so an agent that has done a topic before sees more of it. The agents are the same program; the routing
                is what makes them differ, and the run’s own top-topic share (84% against a 13% chance) is what that
                looks like.
              </p>
            </div>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
              <a href="https://github.com/overfocus/agent-neuron/blob/main/docs/decisions/0028-a-feed-per-neuron.md" className="text-cyan hover:text-ink">Decision 0028: a feed per neuron &rarr;</a>
              <a href="https://github.com/overfocus/agent-neuron-viz" className="text-ink-soft hover:text-green">agent-neuron-viz &rarr;</a>
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Run it yourself</h2>
            <p className="prose-an mt-4 leading-relaxed text-ink-soft">
              The demos run both modes in one command and open the viewer beside them, so the second run joins the first
              on the same clock. This is the command behind the picture; the posts and the agents are invented.
            </p>
            <CodeBlock
              code={{
                lang: 'sh',
                body: `git clone https://github.com/overfocus/agent-neuron-demos
cd agent-neuron-demos
npm run setup
npm run watch feed -- --agents 120 --posts 240 --every 60`,
              }}
            />
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              <span className="font-mono text-green">--every</span> spaces the posts so a person can watch them;{' '}
              <span className="font-mono text-green">--mode feed</span> or{' '}
              <span className="font-mono text-green">--mode broadcast</span> runs one side alone, and{' '}
              <span className="font-mono text-green">--k</span> changes how many agents a post goes to.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            ['The tutorial', '/tutorial', 'Build the same board and three agents by hand, in step 9.'],
            ['The other runs', '/#watch', 'The colony, and the tutorial’s networks, drawn by the same viewer.'],
            ['The demos', 'https://github.com/overfocus/agent-neuron-demos', 'Eight scenarios, each asserting its own outcome.'],
          ].map(([t, href, line]) => (
            <a key={t} href={href} className="group block rounded-xl border border-rule p-5 no-underline hover:border-green">
              <span className="font-mono text-sm font-semibold text-ink group-hover:text-green">{t} &rarr;</span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-soft">{line}</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
