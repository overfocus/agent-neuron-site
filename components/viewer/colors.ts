// The viewer's palette, kept out of the scene module so a legend costs no three.js: the site's bright-on-black hues,
// one per kind of neuron, and the colour of what happens. The legend names every colour; colour is never the only cue.
export const KIND_COLORS: Record<string, string> = {
  source: '#39ff00',
  run: '#ff9f43',
  serve: '#22d3ee',
  http: '#facc15',
  human: '#f472b6',
  composed: '#a78bfa',
};

export const EVENT_COLORS: Record<string, string> = {
  signal: '#22d3ee',
  answer: '#39ff00',
  quiet: '#b4b4bc',
  drop: '#ffc14d',
  error: '#ff7a7a',
  unknown: '#ff7a7a',
  fail: '#ff7a7a',
};

export const UNKNOWN_KIND = '#b4b4bc';
