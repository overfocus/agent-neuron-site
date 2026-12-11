'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

const narrowQuery = () => (typeof window === 'undefined' ? null : matchMedia('(max-width: 900px)'));
function subscribeNarrow(on: () => void) {
  const mq = narrowQuery();
  mq?.addEventListener('change', on);
  return () => mq?.removeEventListener('change', on);
}
const isNarrow = () => narrowQuery()?.matches ?? false;

/**
 * The project's own viewer, embedded: Neuron Space, built as a static app and playing a kept scenario. The page starts
 * it when the frame comes into view and stops it when it leaves, so a run does not play out to an empty room. A narrow
 * screen gets the compact scenario: two panes on a phone are two unreadable panes.
 */
export function EmbeddedViewer({
  src,
  compactSrc,
  title,
  heightClass = 'h-[520px] sm:h-[640px] lg:h-[720px]',
}: {
  src: string;
  /** What a narrow screen plays instead (one pane, not two). */
  compactSrc?: string;
  title: string;
  heightClass?: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const visible = useRef(false);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  const chosen = narrow && compactSrc ? compactSrc : src;

  const say = useCallback((kind: 'play' | 'pause') => {
    frame.current?.contentWindow?.postMessage(kind, location.origin);
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting && e.intersectionRatio > 0.35;
        say(visible.current ? 'play' : 'pause');
      },
      { threshold: [0, 0.35, 0.6] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      say('pause');
    };
  }, [say, chosen]);

  // The frame's own load can finish after the first "play" was posted: ask again once it is listening.
  const onLoad = useCallback(() => {
    if (visible.current) say('play');
  }, [say]);

  return (
    <iframe
      ref={frame}
      src={chosen}
      onLoad={onLoad}
      title={title}
      loading="lazy"
      className={`w-full rounded-xl border border-rule bg-bg ${heightClass}`}
      allow="fullscreen"
    />
  );
}
