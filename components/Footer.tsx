import Link from 'next/link';
import SiteCredit from '@/components/site-credit/SiteCredit';
import { DECISIONS_URL, LAB, NAV, REPO, SITE, SPEC_URL } from '@/data/site';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-rule bg-panel">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-3">
        <div>
          <p className="font-mono text-sm font-semibold">agent-neuron</p>
          <p className="mt-2 text-sm text-ink-soft">
            An experiment at concept stage: the spec is a draft and may change in any way until it is called 1.
          </p>
        </div>
        <ul className="space-y-1.5 text-sm">
          {NAV.map((n) => (
            <li key={n.href}><Link href={n.href} className="text-ink-soft hover:text-green">{n.label}</Link></li>
          ))}
        </ul>
        <ul className="space-y-1.5 text-sm">
          <li><a href={REPO} className="text-ink-soft hover:text-green">The repo on GitHub</a></li>
          <li><a href={SPEC_URL} className="text-ink-soft hover:text-green">SPEC.md</a></li>
          <li><a href={DECISIONS_URL} className="text-ink-soft hover:text-green">Decision records</a></li>
          <li><a href={LAB} className="text-ink-soft hover:text-green">The series on kevinferron.com</a></li>
        </ul>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-10 text-ink">
        <SiteCredit siteUrl={SITE.url} siteName={SITE.name} />
      </div>
    </footer>
  );
}
