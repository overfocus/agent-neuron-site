import { ImageResponse } from 'next/og';

export const alt = 'agent-neuron: wire programs together, and let each one carry its own rules.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0a0a0a', padding: 72, color: '#e8ece9', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, border: '6px solid #39ff00', boxShadow: '0 0 24px #39ff00' }} />
          <div style={{ fontSize: 40, color: '#39ff00' }}>agent-neuron</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, lineHeight: 1.1, fontFamily: 'sans-serif', fontWeight: 600 }}>
          <div>Wire programs together.</div>
          <div style={{ color: '#39ff00' }}>Let each one carry its own rules.</div>
        </div>
        <div style={{ fontSize: 28, color: '#a3aca6' }}>A spec, a Rust engine, a tutorial and every project built on it · neuron.kevinferron.com</div>
      </div>
    ),
    size,
  );
}
