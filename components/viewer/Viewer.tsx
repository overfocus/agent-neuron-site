'use client';

// The site's view of a real run: agent-neuron-viz's 3D network scene, replaying a kept trace event by event. Play,
// pause, scrub or step the run's clock; drag to orbit; click a neuron to read what it did. The scene draws the network
// file the run used, laid out the way the viewer lays it out, with the palette of this page.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { NetworkDiagram } from '@/components/NetworkDiagram';
import { EVENT_COLORS, KIND_COLORS } from './colors';
import type { NetworkScene, NeuronStats } from './scene';
import type { PlacedNeuron } from './layout';
import type { Scenario, TraceEvent } from './types';

const SPEEDS = [0.5, 1, 2, 4];
/** After the last event, how long the picture holds before it starts again. */
const HOLD_MS = 1400;

type Ready = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; scenario: Scenario };

interface Picked {
  key: string;
  stats?: NeuronStats;
  placed?: PlacedNeuron;
  waiting: number;
}

interface Props {
  /** The scene file under public/scenes, without .json. */
  id: string;
  /** A caption under the picture; the page says what to notice. */
  caption?: React.ReactNode;
  className?: string;
  /** The home hero: a slow automatic turn, and the run repeats. */
  hero?: boolean;
  /** The canvas's height, as a class pair. */
  heightClass?: string;
}

// The reader's motion setting, as a store, so the first render already knows it.
const motionQuery = () => (typeof window === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)'));
function subscribeMotion(on: () => void) {
  const mq = motionQuery();
  mq?.addEventListener('change', on);
  return () => mq?.removeEventListener('change', on);
}
const prefersReduced = () => motionQuery()?.matches ?? false;

export function Viewer({ id, caption, className = '', hero = false, heightClass = 'h-[300px] sm:h-[360px]' }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<NetworkScene | null>(null);
  const events = useRef<TraceEvent[]>([]);
  const cursor = useRef(0);
  const playhead = useRef(0);
  const playing = useRef(false);
  const speed = useRef(1);
  const raf = useRef(0);
  const last = useRef(0);
  const holdUntil = useRef(0);
  const selKey = useRef<string | null>(null);
  /** The last event the playhead passed, for the one-line "what just happened" under the clock. */
  const lastFired = useRef<TraceEvent | null>(null);

  const [ready, setReady] = useState<Ready>({ status: 'loading' });
  /** A scene that cannot start (no WebGL, a failed import): the run's data is still here, the picture is not. */
  const [fatal, setFatal] = useState<string | null>(null);
  const [isPlaying, setPlaying] = useState(false);
  const [clock, setClock] = useState(0);
  const [fired, setFired] = useState(0);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  /** A scene's WebGL context is made the first time its picture is near the viewport, never before. */
  const [near, setNear] = useState(false);

  const reduced = useSyncExternalStore(subscribeMotion, prefersReduced, () => false);

  useEffect(() => {
    const el = gate.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Load the scene file.
  useEffect(() => {
    let alive = true;
    fetch(`/scenes/${id}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status} ${r.statusText}`))))
      .then((s: Scenario) => alive && setReady({ status: 'ready', scenario: s }))
      .catch((e: Error) => alive && setReady({ status: 'error', message: e.message }));
    return () => {
      alive = false;
    };
  }, [id]);

  const scenario = ready.status === 'ready' ? ready.scenario : null;
  const duration = useMemo(
    () => (scenario && scenario.events.length ? scenario.events[scenario.events.length - 1].t : 0),
    [scenario],
  );

  const setRunPlaying = useCallback((on: boolean) => {
    playing.current = on;
    setPlaying(on);
  }, []);

  /** Put the picture where the clock says, firing everything up to it without the animation. */
  const seek = useCallback(
    (t: number) => {
      const scene = sceneRef.current;
      if (!scene || !scenario) return;
      playhead.current = Math.max(0, Math.min(t, duration));
      scene.resetActivity();
      cursor.current = 0;
      lastFired.current = null;
      const ev = events.current;
      while (cursor.current < ev.length && ev[cursor.current].t <= playhead.current) {
        scene.event(ev[cursor.current], true);
        if (ev[cursor.current].type !== 'quiet') lastFired.current = ev[cursor.current];
        cursor.current++;
      }
      scene.ageing(playhead.current);
      if (scene.walking.size) scene.walk(playhead.current);
      setClock(playhead.current);
      setFired(cursor.current);
      setLastEvent(lastFired.current ? describe(lastFired.current) : null);
    },
    [scenario, duration],
  );

  const pick = useCallback((key: string | null) => {
    selKey.current = key;
    if (!key) {
      setPicked(null);
      return;
    }
    const scene = sceneRef.current;
    setPicked({
      key,
      stats: scene?.stats(key),
      placed: scene?.neuron(key),
      waiting: scene?.waiting(key) ?? 0,
    });
  }, []);

  // Build the scene and run the clock, once the picture is near the viewport.
  useEffect(() => {
    if (!near || !scenario || !host.current) return;
    let disposed = false;
    let scene: NetworkScene | null = null;
    let observer: IntersectionObserver | null = null;
    let hudAt = 0;

    (async () => {
      const webgl = (() => {
        try {
          const c = document.createElement('canvas');
          return !!(c.getContext('webgl2') || c.getContext('webgl'));
        } catch {
          return false;
        }
      })();
      if (!webgl) {
        setFatal('This browser has no WebGL, so the 3D view cannot start.');
        return;
      }
      const [{ NetworkScene }, { layout }, { trips }] = await Promise.all([
        import('./scene'),
        import('./layout'),
        import('./walk'),
      ]);
      if (disposed || !host.current) return;
      scene = new NetworkScene(host.current, pick);
      sceneRef.current = scene;
      scene.show(layout(scenario.network));
      scene.setAutoRotate(hero);
      scene.setEvaporate(scenario.ground?.evaporate ?? 0);
      events.current = scenario.events;
      if (scenario.walk?.length) {
        scene.setWalkers(scenario.walk);
        scene.setTrips(trips(scenario.events, new Set(scenario.walk)));
      }
      cursor.current = 0;
      lastFired.current = null;
      playhead.current = 0;
      setFired(0);
      setClock(0);
      setLastEvent(null);

      // The run plays while the picture is on screen; a person can stop it.
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!scene) return;
          if (entry.isIntersecting) {
            scene.start();
            if (!reduced && !selKey.current) setRunPlaying(true);
          } else {
            scene.stop();
            setRunPlaying(false);
          }
        },
        { threshold: 0.35 },
      );
      observer.observe(host.current);
      if (!reduced) setRunPlaying(true);

      const tick = (now: number) => {
        const dt = Math.min(250, now - (last.current || now));
        last.current = now;
        if (playing.current && scene) {
          if (now >= holdUntil.current) {
            playhead.current += dt * speed.current;
            const ev = events.current;
            while (cursor.current < ev.length && ev[cursor.current].t <= playhead.current) {
              scene.event(ev[cursor.current], false);
              // A quiet is counted on the neuron, never narrated: it would bury every other line.
              if (ev[cursor.current].type !== 'quiet') lastFired.current = ev[cursor.current];
              cursor.current++;
            }
            scene.ageing(playhead.current);
            if (scene.walking.size) scene.walk(playhead.current);
            if (playhead.current >= duration + HOLD_MS) {
              if (hero) {
                scene.resetActivity();
                cursor.current = 0;
                lastFired.current = null;
                playhead.current = 0;
                setFired(0);
                setLastEvent(null);
              } else {
                playhead.current = duration;
                setRunPlaying(false);
              }
            }
          }
        }
        // While paused nothing changes: the counters and the panel stay as the last frame left them.
        if (scene && playing.current && now - hudAt > 120) {
          hudAt = now;
          setClock(Math.min(playhead.current, duration));
          setFired((f) => (f === cursor.current ? f : cursor.current));
          setLastEvent((s) => {
            const next = lastFired.current ? describe(lastFired.current) : null;
            return next === s ? s : next;
          });
          const key = selKey.current;
          if (key) {
            setPicked((p) => (p && p.key === key ? { key, stats: scene!.stats(key), placed: scene!.neuron(key), waiting: scene!.waiting(key) } : p));
          }
        }
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    })().catch((e: Error) => setFatal(e.message));

    return () => {
      disposed = true;
      observer?.disconnect();
      cancelAnimationFrame(raf.current);
      scene?.dispose();
      sceneRef.current = null;
      playing.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new id remounts; `hero`, `pick`, `reduced` and `duration` are per mount
  }, [near, scenario, setRunPlaying]);

  // A hidden tab should not keep a WebGL loop warm.
  useEffect(() => {
    const on = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      if (document.hidden) scene.stop();
      else scene.start();
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  const toggle = useCallback(() => {
    if (!sceneRef.current) return;
    if (playing.current) {
      setRunPlaying(false);
      return;
    }
    if (playhead.current >= duration) seek(0);
    holdUntil.current = 0;
    setRunPlaying(true);
  }, [duration, seek, setRunPlaying]);

  const pickSpeed = (i: number) => {
    speed.current = SPEEDS[i];
    setSpeedIdx(i);
  };

  const summary = useMemo(() => {
    if (!scenario) return null;
    const net = scenario.network;
    return { name: net.name, neurons: net.neurons.length, links: net.links.length };
  }, [scenario]);

  const kinds = scenario ? [...new Set(scenario.network.neurons.map((n) => n.kind))] : [];
  const neuron = picked ? scenario?.network.neurons.find((n) => n.id === picked.key) : undefined;
  const total = scenario?.events.length ?? 0;

  return (
    <figure className={`overflow-hidden rounded-xl border border-rule bg-panel ${className}`}>
      <p className="sr-only">
        {scenario
          ? `${scenario.title}: ${scenario.network.neurons.length} neurons and ${scenario.network.links.length} links. ${scenario.network.description} The run replays ${total} events over ${duration} milliseconds.`
          : 'A 3D view of a network run.'}
      </p>
      <div className="relative" ref={gate}>
        <div
          ref={host}
          className={`viewer-stage relative w-full ${heightClass} touch-none`}
          aria-hidden="true"
        />

        {/* What this is, and how far along it is. */}
        <div className="pointer-events-none absolute left-3 top-3 max-w-[70%] font-mono text-[11px] leading-relaxed">
          <p className="text-green">{summary?.name ?? id}</p>
          <p className="text-ink-soft">
            {summary ? `${summary.neurons} neurons · ${summary.links} links` : 'loading a run…'}
          </p>
        </div>

        {ready.status === 'loading' && (
          <p className="absolute inset-0 flex items-center justify-center font-mono text-xs text-ink-soft">loading the run…</p>
        )}
        {(fatal || ready.status === 'error') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            {id === 'review' && <NetworkDiagram className="h-auto w-full max-w-xl opacity-90" />}
            <p className="max-w-md font-mono text-xs text-ink-soft">
              The 3D view could not start: {fatal ?? (ready.status === 'error' ? ready.message : '')}
              {id === 'review' && ' The network is drawn above: drafts to two checks, both to a judge, then publish.'}
            </p>
          </div>
        )}

        {/* The neuron that was picked, with what it did in this run. */}
        {picked && neuron && (
          <div className="absolute right-3 top-3 w-64 max-w-[80%] rounded-lg border border-rule bg-bg/95 p-3 text-xs backdrop-blur">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-sm font-semibold text-ink">{picked.key}</p>
              <button
                type="button"
                onClick={() => { sceneRef.current?.select(null); pick(null); }}
                className="text-ink-soft hover:text-ink"
                aria-label="Close the neuron panel"
              >
                ×
              </button>
            </div>
            <p className="mt-1 font-mono text-[11px] text-green">{neuron.kind}</p>
            <p className="mt-2 leading-relaxed text-ink-soft">{neuron.description}</p>
            {(neuron.effect || neuron.options) && (
              <p className="mt-2 font-mono text-[11px] text-cyan">
                {[neuron.effect ? 'effect' : '', ...Object.entries(neuron.options ?? {}).map(([k, v]) => `${k} ${v}`)]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            {picked.placed && picked.placed.level > 0 && (
              <p className="mt-2 text-ink-soft">Inside a composed neuron: sealed, so a run&apos;s events never name it.</p>
            )}
            {picked.stats && picked.placed?.level === 0 && <Stats stats={picked.stats} waiting={picked.waiting} />}
          </div>
        )}

        {!isPlaying && !fatal && ready.status === 'ready' && fired === 0 && (
          <button
            type="button"
            onClick={toggle}
            className="absolute inset-0 flex items-center justify-center bg-bg/35 transition hover:bg-bg/20"
            aria-label="Play the run"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-green bg-bg/80 text-green">
              <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
        )}
      </div>

      {/* The clock: play, restart, scrub, speed, and the count of events played. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule bg-panel-2 px-3 py-2">
        <button
          type="button"
          onClick={toggle}
          disabled={ready.status !== 'ready' || !!fatal}
          className="flex h-8 w-8 items-center justify-center rounded border border-rule text-ink hover:border-green hover:text-green disabled:opacity-40"
          aria-label={isPlaying ? 'Pause the run' : 'Play the run'}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M7 5h4v14H7zm6 0h4v14h-4z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <button
          type="button"
          onClick={() => { seek(0); setRunPlaying(false); }}
          disabled={ready.status !== 'ready' || !!fatal}
          className="h-8 rounded border border-rule px-2 font-mono text-[11px] text-ink-soft hover:border-green hover:text-green disabled:opacity-40"
        >
          restart
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(1, Math.round(duration))}
          step={1}
          value={Math.round(clock)}
          onChange={(e) => { seek(Number(e.target.value)); setRunPlaying(false); }}
          disabled={ready.status !== 'ready' || !!fatal}
          aria-label="The run's clock, in milliseconds"
          className="vscrub h-1 min-w-[8rem] flex-1 cursor-pointer"
        />
        <span className="font-mono text-[11px] tabular-nums text-ink-soft">
          {Math.round(clock).toLocaleString()} / {Math.round(duration).toLocaleString()} ms
        </span>
        <span className="font-mono text-[11px] tabular-nums text-ink-soft" title="events played / events in the trace">
          {fired.toLocaleString()} / {total.toLocaleString()} events
        </span>
        <div className="flex items-center gap-0.5" role="group" aria-label="Playback speed">
          {SPEEDS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => pickSpeed(i)}
              className={`rounded px-1.5 py-1 font-mono text-[11px] ${i === speedIdx ? 'bg-green text-black' : 'text-ink-soft hover:text-ink'}`}
              aria-pressed={i === speedIdx}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      {/* What the playhead just passed: the fastest way to see what a run is doing. */}
      <div className="flex items-baseline gap-2 border-t border-rule bg-panel-2 px-3 py-1.5 font-mono text-[11px] text-ink-soft">
        <span className="shrink-0 uppercase tracking-[0.14em] text-ink-soft/70">last event</span>
        <span className="truncate text-ink">{lastEvent ?? '—'}</span>
      </div>

      <figcaption className="space-y-2 px-3 py-3 text-sm leading-relaxed text-ink-soft">
        {caption}
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
          {kinds.map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2 w-2 rounded-full" style={{ background: KIND_COLORS[k] ?? '#b4b4bc' }} />
              {k}
            </span>
          ))}
          <span aria-hidden className="hidden text-ink-soft/40 sm:inline">|</span>
          {(['signal', 'answer', 'drop'] as const).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2 w-2" style={{ background: EVENT_COLORS[k] }} />
              {k}
            </span>
          ))}
          {!fatal && <span className="text-ink-soft/70">drag to orbit · click a neuron</span>}
        </span>
        {scenario && (
          <span className="block font-mono text-[11px] text-ink-soft/60">
            {scenario.note} · {scenario.source.engine} · {scenario.source.date}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/** One event in a line, in the trace's own words. */
function describe(ev: TraceEvent): string {
  const to = ev.to?.join(', ') ?? '';
  switch (ev.type) {
    case 'signal':
      return `signal ${ev.from} → ${to}`;
    case 'answer':
      return `answer ${ev.from} → ${to || '—'}`;
    case 'quiet':
      return `quiet ${ev.from}`;
    case 'drop':
      return `drop ${ev.neuron} (${ev.reason ?? 'dropped'})`;
    case 'error':
      return `error ${ev.neuron}${ev.code ? ` (${ev.code})` : ''}`;
    case 'unknown':
      return `unknown ${ev.neuron}`;
    case 'ground':
      return `ground ${ev.place} = ${ev.v ?? 0}`;
    case 'finished':
      return 'finished';
    default:
      return ev.type;
  }
}

function Stats({ stats, waiting }: { stats: NeuronStats; waiting: number }) {
  const rows: [string, number][] = [
    ['signals sent', stats.sent],
    ['signals received', stats.received],
    ['answers', stats.answers],
    ['quiet', stats.quiet],
    ['drops', stats.drops],
    ['errors', stats.errors],
  ];
  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2">
          <dt className="text-ink-soft">{k}</dt>
          <dd className="tabular-nums text-ink">{v}</dd>
        </div>
      ))}
      {waiting > 0 && (
        <div className="col-span-2 mt-1 text-amber">
          waiting on a person for {waiting} call{waiting === 1 ? '' : 's'}
        </div>
      )}
    </dl>
  );
}
