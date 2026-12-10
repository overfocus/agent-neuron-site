export function PageHead({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-rule">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-14">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-green">{kicker}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        {children && <div className="prose-an mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{children}</div>}
      </div>
    </div>
  );
}
