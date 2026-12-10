import Link from 'next/link';
import Image from 'next/image';
import { NAV, REPO } from '@/data/site';

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5 font-mono text-sm font-semibold text-ink no-underline">
          <Image src="/mark.svg" alt="" width={28} height={28} priority />
          agent-neuron
        </Link>
        <nav aria-label="Main" className="order-3 w-full sm:order-none sm:w-auto">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-ink-soft no-underline hover:text-green">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a href={REPO} className="ml-auto rounded-md border border-rule px-3 py-1.5 font-mono text-xs text-ink no-underline hover:border-green hover:text-green">
          GitHub &rarr;
        </a>
      </div>
    </header>
  );
}
