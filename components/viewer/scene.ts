// The 3D picture, ported from agent-neuron-viz: one sphere per neuron (coloured by kind), a glass shell per composed
// neuron with its inner network inside, a line and arrowhead per link, and pulses that travel the links as a run's
// events play. The palette is the site's; the layout module is the viewer's, so the two draw a network alike.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import type { Layout, PlacedNeuron } from './layout';
import type { TraceEvent } from './types';
import { stride, type Trip } from './walk';
import { EVENT_COLORS, KIND_COLORS, UNKNOWN_KIND } from './colors';

const TRAIL_GLOW = '#39ff00';
const TRAIL_DARK = '#1c242c';
/** The aged ground at which a trail glow is full. */
const TRAIL_FULL = 6;
const PULSE_MS = 520;
const FLASH_MS = 550;
const MAX_PULSES = 400;
/** A walker's drawn size against an ordinary neuron's: many small things moving. */
const WALKER_SIZE = 0.32;
/** How far the hero's idle turn swings either side of the front view. */
const IDLE_TURN = (20 * Math.PI) / 180;

export interface NeuronStats {
  sent: number;
  received: number;
  answers: number;
  quiet: number;
  drops: number;
  errors: number;
}

interface NodeView {
  placed: PlacedNeuron;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  base: THREE.Color;
  flashColor: THREE.Color;
  flashAt: number;
  stats: NeuronStats;
  label: HTMLElement;
  size: number;
}

interface LinkView {
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  cone: THREE.Mesh;
  count: number;
  /** The place the link points at: a trail's glow is its ground there. */
  to: string;
}

interface Pulse {
  mesh: THREE.Mesh;
  a: THREE.Vector3;
  b: THREE.Vector3;
  lift: THREE.Vector3;
  start: number;
}

const emptyStats = (): NeuronStats => ({ sent: 0, received: 0, answers: 0, quiet: 0, drops: 0, errors: 0 });

export class NetworkScene {
  readonly renderer: THREE.WebGLRenderer;
  private labels = new CSS2DRenderer();
  private scene = new THREE.Scene();
  // A long lens: a node nearer the camera stays close in size to one behind it, so a layout reads as a graph
  // rather than a photograph.
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 4000);
  private controls: OrbitControls;
  private graph = new THREE.Group();
  private pulses: Pulse[] = [];
  private pulseGeo = new THREE.SphereGeometry(0.3, 12, 8);
  private nodes = new Map<string, NodeView>();
  private links = new Map<string, LinkView>();
  private selection: THREE.Mesh;
  private selected: string | null = null;
  private failAt = -Infinity;
  private raycaster = new THREE.Raycaster();
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private walkers = new Set<string>();
  private tripsByWalker = new Map<string, Trip[]>();
  /** The engine's ground, as the run's `ground` events say: the latest { v, at } per place (SPEC 4.5). */
  private ground = new Map<string, { v: number; at: number }>();
  /** What each food last said it had, carried by the nest's stock broadcasts. */
  private stock = new Map<string, number>();
  /** The network file's evaporate; 0 keeps the last write's value. */
  private evaporate = 0;
  /** The playhead on the run's clock, ms: the ground ages against it. */
  private playhead = 0;
  private animation: ((now: number) => void) | null = null;
  private resizeObserver: ResizeObserver;
  speed = 1;

  constructor(
    private container: HTMLElement,
    private onSelect: (key: string | null) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    container.append(this.renderer.domElement);
    this.labels.domElement.className = 'vlabels';
    container.append(this.labels.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x24303a, 1.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(10, 20, 14);
    this.scene.add(sun, this.graph);
    this.selection = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 }),
    );
    this.selection.visible = false;
    this.scene.add(this.selection);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.pickOnClick();
    this.start();
    // Dev only: a handle for browser checks (which neuron is which colour, what a click selects).
    if (process.env.NODE_ENV !== 'production') {
      const w = window as unknown as { __viewers?: NetworkScene[] };
      w.__viewers = [...(w.__viewers ?? []), this];
    }
  }

  /** Dev only: the scene's own view of a neuron, for browser checks. */
  debug(key: string): unknown {
    const n = this.nodes.get(key);
    return n ? { kind: n.placed.neuron.kind, base: n.base.getHexString(), emissive: n.mat.emissive.getHexString() } : null;
  }

  start(): void {
    if (this.animation) return;
    this.animation = (now) => this.frame(now);
    this.renderer.setAnimationLoop(this.animation);
  }

  stop(): void {
    this.animation = null;
    this.renderer.setAnimationLoop(null);
  }

  /** Draw a network, replacing whatever was shown. */
  show(layout: Layout): void {
    this.clear();
    for (const p of layout.neurons) this.addNeuron(p);
    for (const l of layout.links) this.addLink(l.from, l.to);
    // The camera fits the drawing, whatever its aspect: a bounding sphere round every neuron, looked at from the
    // front, or from above for a file that places its own neurons (a map).
    const box = new THREE.Box3();
    for (const p of layout.neurons) box.expandByPoint(new THREE.Vector3(p.pos[0] - p.radius, p.pos[1] - p.radius, p.pos[2] - p.radius)).expandByPoint(new THREE.Vector3(p.pos[0] + p.radius, p.pos[1] + p.radius, p.pos[2] + p.radius));
    box.getCenter(this.center);
    this.points = layout.neurons.map((p) => ({ pos: new THREE.Vector3(...p.pos), radius: p.radius }));
    this.viewDir.set(0.06, layout.neurons.some((p) => p.neuron.at) ? 0.95 : 0.28, 1).normalize();
    this.fit();
  }

  /**
   * Put the camera where the whole drawing fits, with a little air round it: each neuron's own depth plus the angle
   * its extent subtends, and the farthest wins. Combining the widest and the deepest separately pushes the camera
   * back past both, which leaves a small network floating in its frame.
   */
  private fit(): void {
    if (!this.points.length) return;
    const fovY = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const fovX = Math.atan(Math.tan(fovY) * Math.max(0.2, this.camera.aspect));
    const up = new THREE.Vector3(0, 1, 0);
    const tanX = Math.tan(fovX);
    const tanY = Math.tan(fovY);
    const d = new THREE.Vector3();
    const dir = new THREE.Vector3();
    // The idle turn swings the camera within IDLE_TURN either side of the front view: fit the widest swing so the
    // picture never clips mid-turn and never zooms.
    const yaws = this.turning ? [0, IDLE_TURN, -IDLE_TURN] : [0];
    let dist = 0;
    for (const p of this.points) {
      d.copy(p.pos).sub(this.center);
      for (const yaw of yaws) {
        dir.copy(this.viewDir).applyAxisAngle(up, yaw);
        const right = new THREE.Vector3(0, 1, 0).cross(dir);
        if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
        right.normalize();
        const upAxis = new THREE.Vector3().crossVectors(dir, right).normalize();
        const need = Math.max(
          (Math.abs(d.dot(right)) + p.radius) / tanX,
          (Math.abs(d.dot(upAxis)) + p.radius) / tanY,
        );
        dist = Math.max(dist, d.dot(dir) + need);
      }
    }
    this.fitDist = dist * 1.06;
    this.placeCamera(0);
    this.controls.target.copy(this.center);
    this.controls.update();
  }

  /** The camera at the idle turn's angle `phase` (radians), `fitDist` back from the centre. */
  private placeCamera(phase: number): void {
    const dir = this.viewDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), phase);
    this.camera.position.copy(this.center).addScaledVector(dir, this.fitDist);
    this.camera.lookAt(this.center);
  }

  private center = new THREE.Vector3();
  private points: { pos: THREE.Vector3; radius: number }[] = [];
  private viewDir = new THREE.Vector3(0.06, 0.28, 1).normalize();
  private fitDist = 30;
  /** The hero turns slowly while nobody touches it; the fit reserves the whole swing. */
  private turning = false;

  /** A slow turn while nobody is touching it; the hero asks for it, and touching it stops the turn. */
  setAutoRotate(on: boolean): void {
    this.turning = on && !this.reducedMotion.matches;
    if (this.nodes.size) this.fit();
  }

  clear(): void {
    for (const obj of [...this.graph.children]) {
      this.graph.remove(obj);
      obj.traverse((o) => {
        if (o instanceof CSS2DObject) o.element.remove();
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    }
    this.nodes.clear();
    this.links.clear();
    this.walkers.clear();
    this.tripsByWalker.clear();
    this.ground.clear();
    this.stock.clear();
    this.pulses = [];
    this.select(null);
  }

  /** Back to before any event: no counts, no pulses. */
  resetActivity(): void {
    for (const n of this.nodes.values()) {
      n.stats = emptyStats();
      n.flashAt = -Infinity;
      this.setLabel(n, n.placed.id);
    }
    for (const l of this.links.values()) l.count = 0;
    for (const p of this.pulses) this.graph.remove(p.mesh);
    this.pulses = [];
    this.failAt = -Infinity;
    this.ground.clear();
    this.stock.clear();
  }

  setEvaporate(r: number): void {
    this.evaporate = r;
  }

  /** The playhead on the run's clock: the scene's ground ages against it. */
  ageing(t: number): void {
    this.playhead = t;
  }

  stats(key: string): NeuronStats | undefined {
    return this.nodes.get(key)?.stats;
  }

  neuron(key: string): PlacedNeuron | undefined {
    return this.nodes.get(key)?.placed;
  }

  select(key: string | null): void {
    this.selected = key && this.nodes.has(key) ? key : null;
    for (const [k, v] of this.nodes) v.label.classList.toggle('chosen', k === this.selected);
    const n = this.selected ? this.nodes.get(this.selected) : undefined;
    this.selection.visible = !!n;
    if (n) {
      this.selection.position.copy(n.mesh.position);
      this.selection.scale.setScalar(n.placed.radius * 1.35);
    }
  }

  /** One event at the playhead. `instant` while seeking: counts only. */
  event(ev: TraceEvent, instant: boolean): void {
    const now = performance.now();
    const color = EVENT_COLORS[ev.type];
    if (ev.type === 'fail') {
      if (!instant) this.failAt = now;
      return;
    }
    if (ev.type === 'ground') {
      if (typeof ev.place === 'string' && typeof ev.v === 'number') this.ground.set(ev.place, { v: ev.v, at: ev.t });
      return;
    }
    const from = ev.from ? this.nodes.get(ev.from) : undefined;
    const at = ev.neuron ? this.nodes.get(ev.neuron) : undefined;
    switch (ev.type) {
      case 'signal': {
        if (from) from.stats.sent++;
        this.readStock(ev);
        for (const to of ev.to ?? []) {
          const target = this.nodes.get(to);
          if (target) target.stats.received++;
          const link = this.links.get(`${ev.from}->${to}`);
          if (link) link.count++;
          if (!instant && from && target && !this.walkers.has(ev.from!) && !this.walkers.has(to)) this.pulse(from, target, color, false);
        }
        if (!instant && from) this.flash(from, color, now);
        break;
      }
      case 'answer':
      case 'quiet':
        if (from) from.stats[ev.type === 'answer' ? 'answers' : 'quiet']++;
        if (!instant && from) {
          this.flash(from, color, now);
          if (ev.type === 'answer') {
            for (const to of ev.to ?? []) {
              const target = this.nodes.get(to);
              if (target && !this.walkers.has(to) && !this.walkers.has(ev.from!)) this.pulse(from, target, color, true);
            }
          }
        }
        break;
      case 'drop':
        if (at) at.stats.drops++;
        if (!instant && at) this.flash(at, color, now);
        break;
      case 'error':
      case 'unknown':
        if (at) at.stats.errors++;
        if (!instant && at) this.flash(at, color, now);
        break;
    }
  }

  /** The colony's stock broadcast names a food and what is left there: its label follows. */
  private readStock(ev: TraceEvent): void {
    const data = ev.payload?.type === 'json' ? ev.payload.data : undefined;
    if (!data || typeof data !== 'object') return;
    const food = (data as Record<string, unknown>).food;
    const left = (data as Record<string, unknown>).left;
    if (typeof food !== 'string' || typeof left !== 'number' || !Number.isFinite(left)) return;
    const n = this.nodes.get(food);
    if (!n) return;
    this.stock.set(food, left);
    this.setLabel(n, `${n.placed.id} · ${Math.round(left)}`);
  }

  /** A non-human neuron's label text (humans' labels breathe; this doesn't fight them). */
  private setLabel(n: NodeView, text: string): void {
    if (n.placed.neuron.kind === 'human') return;
    if (n.label.textContent !== text) n.label.textContent = text;
  }

  private addNeuron(p: PlacedNeuron): void {
    const kindColor = new THREE.Color(KIND_COLORS[p.neuron.kind] ?? UNKNOWN_KIND);
    const composed = p.neuron.kind === 'composed';
    const inner = p.level > 0;
    const mat = new THREE.MeshStandardMaterial({
      color: kindColor,
      roughness: composed ? 0.15 : 0.45,
      metalness: 0.1,
      emissive: kindColor.clone(),
      emissiveIntensity: 0.08,
      transparent: composed || inner,
      opacity: composed ? 0.13 : inner ? 0.6 : 1,
      depthWrite: !composed,
      side: composed ? THREE.DoubleSide : THREE.FrontSide,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.radius, composed ? 48 : 28, composed ? 32 : 18), mat);
    mesh.position.set(...p.pos);
    mesh.userData.key = p.key;
    if (composed) {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(p.radius * 1.001, 1)),
        new THREE.LineBasicMaterial({ color: kindColor, transparent: true, opacity: 0.3 }),
      );
      mesh.add(edges);
    }
    const el = document.createElement('div');
    el.className = `vlabel${inner ? ' inner' : ''}${composed ? ' composed' : ''}${p.neuron.kind === 'human' ? ' human' : ''}${p.neuron.effect ? ' effect' : ''}`;
    el.textContent = p.cycle ? `${p.id} ↻` : p.neuron.effect ? `${p.id} ⚑` : p.id;
    if (p.neuron.effect) el.title = 'effect: never cut; a crash is unknown';
    const label = new CSS2DObject(el);
    label.position.set(0, p.radius + (composed ? 0.3 : 0.45), 0);
    mesh.add(label);
    this.graph.add(mesh);
    this.nodes.set(p.key, {
      placed: p,
      mesh,
      mat,
      base: kindColor,
      flashColor: new THREE.Color(),
      flashAt: -Infinity,
      stats: emptyStats(),
      label: el,
      size: 1,
    });
  }

  /** The neurons a run draws walking (the colony's ants): their labels hide until selected. */
  setWalkers(ids: Iterable<string>): void {
    this.walkers = new Set([...ids].filter((id) => this.nodes.has(id)));
    for (const [key, n] of this.nodes) {
      n.label.classList.toggle('walker', this.walkers.has(key));
      n.size = this.walkers.has(key) ? WALKER_SIZE : 1;
    }
  }

  get walking(): ReadonlySet<string> {
    return this.walkers;
  }

  setTrips(trips: Map<string, Trip[]>): void {
    this.tripsByWalker = trips;
  }

  /** Put every walker where it is at `t` (ms on the run's clock). */
  walk(t: number): void {
    for (const id of this.walkers) {
      const n = this.nodes.get(id);
      if (!n) continue;
      const home = new THREE.Vector3(...n.placed.pos);
      const s = this.reducedMotion.matches ? null : stride(this.tripsByWalker.get(id), t);
      const target = s ? this.nodes.get(s.trip.target) : undefined;
      if (s && target) {
        // Stop at the target's surface, not inside it.
        const to = target.mesh.position.clone();
        to.addScaledVector(home.clone().sub(to).normalize(), target.placed.radius + n.placed.radius * n.size);
        n.mesh.position.lerpVectors(home, to, s.k);
      } else {
        n.mesh.position.copy(home);
      }
      if (this.selected === id) this.selection.position.copy(n.mesh.position);
    }
  }

  /** Calls a human neuron has been given and not yet answered: what the desk is waiting on a person for. */
  waiting(key: string): number {
    const n = this.nodes.get(key);
    if (!n || n.placed.neuron.kind !== 'human') return 0;
    const s = n.stats;
    return Math.max(0, s.received - s.answers - s.quiet - s.drops - s.errors);
  }

  private addLink(fromKey: string, toKey: string): void {
    const a = this.nodes.get(fromKey);
    const b = this.nodes.get(toKey);
    if (!a || !b) return;
    const [p, q] = this.ends(a, b);
    const mat = new THREE.LineBasicMaterial({ color: this.linkBase, transparent: true, opacity: 0.35 });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, q]), mat);
    const dir = q.clone().sub(p).normalize();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.5, 12),
      new THREE.MeshBasicMaterial({ color: this.linkBase, transparent: true, opacity: 0.6 }),
    );
    cone.position.copy(q).addScaledVector(dir, -0.25);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.graph.add(line, cone);
    this.links.set(`${fromKey}->${toKey}`, { line, mat, cone, count: 0, to: toKey });
  }

  /** A link's two ends, on the spheres' surfaces rather than at their centres. */
  private ends(a: NodeView, b: NodeView): [THREE.Vector3, THREE.Vector3] {
    const p = a.mesh.position.clone();
    const q = b.mesh.position.clone();
    const dir = q.clone().sub(p).normalize();
    return [p.addScaledVector(dir, a.placed.radius), q.addScaledVector(dir, -b.placed.radius)];
  }

  private pulse(a: NodeView, b: NodeView, color: string, reply: boolean): void {
    if (this.reducedMotion.matches || this.pulses.length >= MAX_PULSES) return;
    const [p, q] = this.ends(a, b);
    const mesh = new THREE.Mesh(this.pulseGeo, new THREE.MeshBasicMaterial({ color }));
    mesh.position.copy(p);
    // Replies arc above the link so they read apart from the forward signals.
    const lift = reply ? new THREE.Vector3(0, Math.max(1, p.distanceTo(q) * 0.18), 0) : new THREE.Vector3();
    this.graph.add(mesh);
    this.pulses.push({ mesh, a: p, b: q, lift, start: performance.now() });
  }

  private flash(n: NodeView, color: string, now: number): void {
    n.flashColor.set(color);
    n.flashAt = now;
  }

  private frame(now: number): void {
    const pulseMs = PULSE_MS / Math.max(0.25, Math.min(this.speed, 4));
    this.pulses = this.pulses.filter((p) => {
      const k = (now - p.start) / pulseMs;
      if (k >= 1) {
        this.graph.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        return false;
      }
      p.mesh.position.lerpVectors(p.a, p.b, k).addScaledVector(p.lift, 4 * k * (1 - k));
      return true;
    });
    for (const n of this.nodes.values()) {
      const k = Math.max(0, 1 - (now - n.flashAt) / FLASH_MS);
      const activity = Math.min(0.35, Math.log2(1 + n.stats.received + n.stats.answers) * 0.04);
      n.mat.emissive.copy(n.base).lerp(n.flashColor, k * 0.7);
      n.mat.emissiveIntensity = 0.08 + activity + k * 1.0;
      if (n.placed.neuron.kind !== 'composed') n.mesh.scale.setScalar(n.size * (1 + k * 0.25));
      if (n.placed.neuron.kind === 'human') {
        // A person owes an answer: the neuron breathes until it comes.
        const w = this.waiting(n.placed.key);
        const breathe = w && !this.reducedMotion.matches ? 0.5 + 0.5 * Math.sin(now / 260) : w ? 1 : 0;
        n.mat.emissiveIntensity += breathe * 0.9;
        if (w) n.mesh.scale.setScalar(1 + k * 0.25 + breathe * 0.12);
        const text = w ? `${n.placed.id} · waiting ${w}` : n.placed.id;
        if (n.label.textContent !== text) n.label.textContent = text;
        n.label.classList.toggle('waiting', !!w);
      }
    }
    for (const l of this.links.values()) {
      // The trail the link serves: its target place's ground as the run wrote it, aged live by the network file's
      // evaporate. A place marked dead, or evaporated to 0, takes its trail dark; the rest glow with what is there.
      const g = this.ground.get(l.to);
      const aged = g ? g.v * Math.exp((-this.evaporate * (this.playhead - g.at)) / 1000) : 0;
      if (g && aged <= 0) {
        l.mat.opacity = 0.1;
        l.mat.color.copy(this.linkBase).lerp(this.trailDark, 0.85);
        (l.cone.material as THREE.MeshBasicMaterial).color.copy(l.mat.color);
        (l.cone.material as THREE.MeshBasicMaterial).opacity = 0.25;
      } else {
        const k = Math.max(0, Math.min(1, aged / TRAIL_FULL));
        l.mat.opacity = 0.3 + Math.min(0.6, Math.log2(1 + l.count) * 0.12) + k * 0.3;
        l.mat.color.copy(this.linkBase).lerp(this.trailGlow, k);
        (l.cone.material as THREE.MeshBasicMaterial).color.copy(l.mat.color);
        (l.cone.material as THREE.MeshBasicMaterial).opacity = 0.6;
      }
    }
    const fk = Math.max(0, 1 - (now - this.failAt) / 1200);
    this.renderer.setClearColor(new THREE.Color(0x000000).lerp(new THREE.Color('#5a1020'), fk * 0.6), fk * 0.6);
    if (this.turning) this.placeCamera(Math.sin(now / 7000) * IDLE_TURN);
    else this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }

  /** A link's resting colour, and the colours a trail's glow tends to. */
  private linkBase = new THREE.Color('#8a97a8');
  private trailGlow = new THREE.Color(TRAIL_GLOW);
  private trailDark = new THREE.Color(TRAIL_DARK);

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    if (this.nodes.size) this.fit();
  }

  /** A click that is not a drag selects the neuron under the pointer (or clears). */
  private pickOnClick(): void {
    const el = this.renderer.domElement;
    let down: [number, number] | null = null;
    el.addEventListener('pointerdown', (e) => {
      down = [e.clientX, e.clientY];
      // Once a person takes the camera, it is theirs: the idle turn stops for good.
      if (this.turning) {
        this.turning = false;
        this.controls.target.copy(this.center);
      }
    });
    el.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || !this.animation) return;
      const r = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.raycaster.setFromCamera(ndc, this.camera);
      const meshes = [...this.nodes.values()].map((n) => n.mesh);
      const hits = this.raycaster.intersectObjects(meshes, false);
      // Prefer a solid neuron over the glass shell it sits in.
      const hit = hits.find((h) => this.nodes.get(h.object.userData.key)?.placed.neuron.kind !== 'composed') ?? hits[0];
      const key = (hit?.object.userData.key as string | undefined) ?? null;
      this.select(key);
      this.onSelect(key);
    });
  }

  dispose(): void {
    this.stop();
    this.resizeObserver.disconnect();
    this.clear();
    this.controls.dispose();
    this.selection.geometry.dispose();
    (this.selection.material as THREE.Material).dispose();
    this.pulseGeo.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labels.domElement.remove();
  }
}
