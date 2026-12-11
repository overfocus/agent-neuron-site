/** Every link and name the site repeats. One place, so a move is one edit. */

export const SITE = {
  name: 'agent-neuron',
  url: 'https://neuron.kevinferron.com',
  tagline: 'Wrap any program. Wire it to any other. Let each wrapper carry its own rules.',
  description:
    'agent-neuron is a small specification and a Rust engine for wiring programs, models and people into networks, where every neuron carries its own firing rules instead of a central controller. A tutorial, the architecture, the spec and every project built on it.',
};

export const GH = 'https://github.com/overfocus';
export const REPO = `${GH}/agent-neuron`;
export const SPEC_URL = `${REPO}/blob/main/docs/SPEC.md`;
export const DECISIONS_URL = `${REPO}/tree/main/docs/decisions`;
export const FIXTURES_URL = `${REPO}/tree/main/spec/fixtures`;
export const SCHEMA_URL = `${REPO}/blob/main/spec/network.schema.json`;
export const LAB = 'https://kevinferron.com/lab/agent-neuron';

/** A link to a section of SPEC.md on GitHub, by its heading text. */
export function specAnchor(heading: string): string {
  const slug = heading
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .trim()
    .replace(/ /g, '-');
  return `${SPEC_URL}#${slug}`;
}

export const NAV = [
  { href: '/tutorial', label: 'Tutorial' },
  { href: '/feed', label: 'Feed' },
  { href: '/architecture', label: 'Architecture' },
  { href: '/spec', label: 'Spec' },
  { href: '/projects', label: 'Projects' },
  { href: '/use-cases', label: 'Use cases' },
] as const;

/** Numbers quoted on the site, as of the date beside them. Update them together. */
export const FACTS = {
  asOf: '2026-12-11',
  specVersion: '0.1 (draft)',
  fixtures: 354,
  decisions: 28,
  options: 12,
  kinds: 7,
};
