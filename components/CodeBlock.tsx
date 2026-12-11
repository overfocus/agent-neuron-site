'use client';

import { useState } from 'react';
import type { Code } from '@/data/tutorial';

const LANG: Record<Code['lang'], string> = { js: 'JavaScript', json: 'JSON', sh: 'Terminal', text: 'Text', out: 'Output' };

/**
 * A code block with its file name (or its language) in a tab. A terminal block marks every line as a command and
 * copies the block without its prompts; an output block is what the engine printed, set quieter.
 */
export function CodeBlock({ code }: { code: Code }) {
  const lines = code.body.split('\n');
  const [copied, setCopied] = useState(false);
  const copyable = code.lang !== 'out' && code.lang !== 'text';

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure className="my-4 overflow-hidden rounded-lg border border-rule bg-panel">
      <figcaption className="flex items-center justify-between gap-3 border-b border-rule bg-panel-2 px-4 py-2 font-mono text-xs">
        <span className={code.lang === 'out' ? 'text-ink-soft' : code.file ? 'text-green' : 'text-ink-soft'}>
          {code.lang === 'out' ? 'Output' : (code.file ?? LANG[code.lang])}
        </span>
        <span className="flex items-center gap-3 text-ink-soft">
          {code.file && <span>{LANG[code.lang]}</span>}
          {copyable && (
            <button
              type="button"
              onClick={copy}
              className="rounded border border-rule px-2 py-0.5 text-[11px] hover:border-green hover:text-green"
              aria-label={code.file ? `Copy ${code.file}` : 'Copy this block'}
            >
              {copied ? 'copied' : 'copy'}
            </button>
          )}
        </span>
      </figcaption>
      <pre
        className={`overflow-x-auto p-4 font-mono text-[13px] leading-relaxed ${
          code.lang === 'js' ? 'whitespace-pre' : 'whitespace-pre-wrap break-words'
        } ${code.lang === 'out' ? 'border-l-2 border-rule bg-bg/40 text-ink-soft' : 'text-ink'}`}
      >
        <code>
          {code.lang === 'sh'
            ? lines.map((l, i) => (
                <span key={i} className="block">
                  <span aria-hidden className="select-none text-green">$ </span>
                  {l || ' '}
                </span>
              ))
            : lines.map((l, i) => (
                <span key={i} className="block">
                  {l || ' '}
                </span>
              ))}
        </code>
      </pre>
    </figure>
  );
}
