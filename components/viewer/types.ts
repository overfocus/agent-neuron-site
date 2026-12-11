// The shapes a run gives a drawing: `describe_network`'s network tree (TRACE.md), the v1 trace's events, and the
// scene file the site ships (a real run, slimmed to what a picture needs).
export interface NeuronDesc {
  id: string;
  kind: 'source' | 'run' | 'serve' | 'http' | 'human' | 'composed' | string;
  description: string;
  options?: { threshold?: number; within?: number; maxHops?: number };
  cost?: Record<string, number>;
  /** Where a drawing puts the neuron (SPEC 2.2): a descriptive field. */
  at?: [number, number, number];
  /** Declared `effect` (SPEC 11): a started call is never cut, a crash is `unknown`. */
  effect?: boolean;
  /** A composed neuron's inner network, or a loop mark. */
  network?: NetworkDesc | { file: string; cycle: true };
}

export interface LinkDesc {
  from: string;
  to: string;
}

export interface NetworkDesc {
  file?: string;
  name: string;
  description: string;
  entry?: string;
  exit?: string;
  budget?: Record<string, number>;
  neurons: NeuronDesc[];
  links: LinkDesc[];
}

export interface TraceEvent {
  t: number;
  type: 'signal' | 'answer' | 'quiet' | 'ground' | 'drop' | 'error' | 'unknown' | 'fail' | 'finished' | 'note' | string;
  id?: string;
  from?: string;
  to?: string[];
  trace?: string;
  neuron?: string;
  reason?: string;
  message?: string;
  code?: string;
  what?: string;
  place?: string;
  v?: number;
  status?: string;
  hops?: number;
  replyTo?: string;
  cause?: string;
  payload?: { type: 'json'; data?: unknown; preview?: string; truncated?: boolean } | { type: 'text'; text: string; truncated?: boolean };
  truncated?: number;
}

/** The scene files under public/scenes: one real run, kept as it is drawn. */
export interface Scenario {
  id: string;
  title: string;
  note: string;
  network: NetworkDesc;
  events: TraceEvent[];
  /** Neurons the run draws walking between the places its file gives them (the colony's ants). */
  walk?: string[];
  /** The network file's ground (SPEC 4.5), so a trail's glow ages as it did in the run. */
  ground?: { evaporate?: number };
  /** Where the numbers come from, shown in the viewer's credits line. */
  source: { run: string; engine: string; date: string };
}

export function isNetwork(n: NeuronDesc['network']): n is NetworkDesc {
  return !!n && 'neurons' in n;
}
