import type { Code } from '@/data/tutorial';

const LANG: Record<Code['lang'], string> = { js: 'JavaScript', json: 'JSON', sh: 'Terminal', text: 'Text' };

/** A code block with its file name (or its language) in a tab. Terminal blocks mark the lines you type with a prompt. */
export function CodeBlock({ code }: { code: Code }) {
  const lines = code.body.split('\n');
  return (
    <figure className="my-4 overflow-hidden rounded-lg border border-rule bg-panel">
      <figcaption className="flex items-center justify-between border-b border-rule bg-panel-2 px-4 py-2 font-mono text-xs text-ink-soft">
        <span className={code.file ? 'text-green' : undefined}>{code.file ?? LANG[code.lang]}</span>
        {code.file && <span>{LANG[code.lang]}</span>}
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink">
        <code>
          {code.lang === 'sh'
            ? lines.map((l, i) => {
                const typed = /^(neuron-engine|git|cd|npm|echo|cat|grep|cargo|\(cd)\b/.test(l);
                return (
                  <span key={i} className={typed ? 'block' : 'block text-ink-soft'}>
                    {typed && <span aria-hidden className="select-none text-green">$ </span>}
                    {l || ' '}
                  </span>
                );
              })
            : code.body}
        </code>
      </pre>
    </figure>
  );
}
