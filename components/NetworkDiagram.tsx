/**
 * The tutorial's review network, drawn: a source, two cheap checks, a judge with threshold 2, and an effect. Signals
 * travel the links (CSS only; they stop under reduced motion). Server component, no client JS.
 */
const N = {
  drafts: { x: 70, y: 150, label: 'drafts', sub: 'source' },
  length: { x: 250, y: 70, label: 'length', sub: 'run' },
  words: { x: 250, y: 230, label: 'words', sub: 'run' },
  judge: { x: 430, y: 150, label: 'judge', sub: 'threshold 2' },
  publish: { x: 600, y: 150, label: 'publish', sub: 'effect' },
} as const;
type Id = keyof typeof N;
const LINKS: [Id, Id][] = [
  ['drafts', 'length'],
  ['drafts', 'words'],
  ['length', 'judge'],
  ['words', 'judge'],
  ['judge', 'publish'],
];

export function NetworkDiagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 680 300" role="img" aria-labelledby="nd-title nd-desc" className={className}>
      <title id="nd-title">A small agent-neuron network</title>
      <desc id="nd-desc">
        Drafts enter at a source and go to two checks, length and words. Both feed a judge that acts only when two
        senders agree. The judge feeds publish, an effect that is never cut once it starts.
      </desc>
      <defs>
        <filter id="nd-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#39ff00" floodOpacity="0.5" />
        </filter>
      </defs>
      {LINKS.map(([a, b], i) => {
        const d = `M${N[a].x} ${N[a].y} L${N[b].x} ${N[b].y}`;
        return (
          <g key={`${a}-${b}`}>
            <path d={d} stroke="#26302a" strokeWidth="2" fill="none" />
            <path d={d} stroke="#39ff00" strokeWidth="3" fill="none" strokeLinecap="round" pathLength={120} className="signal" style={{ animationDelay: `${(i % 3) * 0.8}s` }} />
          </g>
        );
      })}
      {(Object.keys(N) as Id[]).map((id) => {
        const n = N[id];
        const effect = id === 'publish';
        const gate = id === 'judge';
        return (
          <g key={id}>
            <circle cx={n.x} cy={n.y} r="26" fill="#0a0a0a" stroke={effect ? '#fbbf24' : gate ? '#22d3ee' : '#39ff00'} strokeWidth="3" filter="url(#nd-glow)" />
            <text x={n.x} y={n.y + 48} textAnchor="middle" fill="#e8ece9" fontSize="14" fontFamily="var(--font-mono)">{n.label}</text>
            <text x={n.x} y={n.y + 65} textAnchor="middle" fill="#a3aca6" fontSize="11" fontFamily="var(--font-mono)">{n.sub}</text>
          </g>
        );
      })}
    </svg>
  );
}
