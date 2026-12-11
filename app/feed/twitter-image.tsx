// The same card as the Open Graph one: the site keeps the two files in step by hand (see app/opengraph-image.tsx).

import { ImageResponse } from 'next/og';

export const alt =
  'One board, 120 agents: a broadcast makes 36,000 decisions for 300 posts, a feed makes 1,200.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ROWS = [
  ['broadcast', '36,000', '300 to each agent', '#fbbf24'],
  ['feed', '1,200', '10 to each agent', '#39ff00'],
] as const;

export default function FeedTwitterImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0a0a0a', padding: 72, color: '#e8ece9', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, border: '6px solid #39ff00', boxShadow: '0 0 24px #39ff00' }} />
          <div style={{ fontSize: 40, color: '#39ff00' }}>agent-neuron</div>
          <div style={{ marginLeft: 'auto', fontSize: 28, color: '#a3aca6' }}>the feed, at scale</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif', fontWeight: 600 }}>
          <div style={{ fontSize: 62, lineHeight: 1.12 }}>One board, 120 agents.</div>
          <div style={{ fontSize: 62, lineHeight: 1.12, color: '#39ff00' }}>The same 300 posts, twice.</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {ROWS.map(([name, decisions, each, colour]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: colour }} />
              <div style={{ width: 190, fontSize: 30, color: colour }}>{name}</div>
              <div style={{ fontSize: 40, color: '#e8ece9' }}>{decisions}</div>
              <div style={{ fontSize: 26, color: "#a3aca6" }}>{`decisions · ${each}`}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 26, color: '#a3aca6' }}>
          Played in Neuron Space, from the run’s own trace · neuron.kevinferron.com/feed
        </div>
      </div>
    ),
    size,
  );
}
