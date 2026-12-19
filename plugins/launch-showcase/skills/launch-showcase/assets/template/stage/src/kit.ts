// Time and DOM helpers of the showcase. Every visual state is a pure function of the time t (in
// seconds of the film), so HyperFrames can seek any frame in any order.

import config from "../../showcase.config.json";

/**
 * The music's grid, from showcase.config.json (music.bpm and music.phase, the only place to set
 * them): BPM and the time of beat 0, a downbeat, in the edited track. Every scene is placed in
 * beats, never in seconds.
 */
export const BPM: number = config.music.bpm;
export const PHASE: number = config.music.phase;
export const BEAT = 60 / BPM;
/** Time of beat m of the edited track. */
export const tb = (m: number) => PHASE + m * BEAT;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Progress of t from a to b, clamped to 0..1. */
export const prog = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
/** Progress between beats ma and mb. */
export const progB = (t: number, ma: number, mb: number) => prog(t, tb(ma), tb(mb));

export const ease = {
  linear: (p: number) => p,
  out2: (p: number) => 1 - (1 - p) ** 2,
  out3: (p: number) => 1 - (1 - p) ** 3,
  out4: (p: number) => 1 - (1 - p) ** 4,
  in2: (p: number) => p * p,
  in3: (p: number) => p ** 3,
  io2: (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2),
  io3: (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  outExpo: (p: number) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  inExpo: (p: number) => (p <= 0 ? 0 : 2 ** (10 * p - 10)),
  ioExpo: (p: number) =>
    p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 2 ** (20 * p - 10) / 2 : (2 - 2 ** (-20 * p + 10)) / 2,
  outBack: (p: number) => {
    const c1 = 1.4;
    const c3 = c1 + 1;
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2;
  },
  /** The brand's entrance curve, cubic-bezier(0.2, 0.7, 0.2, 1), approximated. */
  brand: (p: number) => 1 - (1 - p) ** 3.4,
};

/** A stable hash of two integers in 0..1. */
export function hash(a: number, b = 0) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) % 100000) / 100000;
}

const cache = new WeakMap<Element, Map<string, Element[]>>();
function cached(root: Element, key: string, find: () => Element[]) {
  let m = cache.get(root);
  if (!m) cache.set(root, (m = new Map()));
  let list = m.get(key);
  if (!list) m.set(key, (list = find()));
  return list as HTMLElement[];
}
/** Every element under root marked data-k="key", cached. */
export const all = (root: Element, key: string) =>
  cached(root, `k:${key}`, () => Array.from(root.querySelectorAll(`[data-k="${key}"]`)));
/** The first element under root marked data-k="key". */
export function one(root: Element, key: string): HTMLElement {
  const el = all(root, key)[0];
  if (!el) throw new Error(`stage: no element data-k="${key}"`);
  return el;
}
/** Every element under root matching a CSS selector. Not cached: React may replace them. */
export const selAll = (root: Element, q: string) => Array.from(root.querySelectorAll(q)) as HTMLElement[];
export function sel(root: Element, q: string): HTMLElement {
  const el = selAll(root, q)[0];
  if (!el) throw new Error(`stage: no ${q}`);
  return el;
}

/** Writes inline styles, skipping values that did not change. */
export function css(el: HTMLElement, props: Record<string, string | number>) {
  const st = el.style as unknown as Record<string, string>;
  for (const [k, v] of Object.entries(props)) {
    const s = typeof v === "number" ? String(v) : v;
    if (k.startsWith("--")) {
      if (el.style.getPropertyValue(k) !== s) el.style.setProperty(k, s);
    } else if (st[k] !== s) st[k] = s;
  }
}
/** Sets or removes a boolean attribute. */
export function flag(el: Element, name: string, on: boolean) {
  if (on) {
    if (!el.hasAttribute(name)) el.setAttribute(name, "");
  } else if (el.hasAttribute(name)) el.removeAttribute(name);
}
export function attr(el: Element, name: string, value: string | null) {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}
export function text(el: Element, s: string) {
  if (el.textContent !== s) el.textContent = s;
}

/** Opacity and a transform in one call; hidden when fully transparent. */
export function show(el: HTMLElement, o: number, tf = "") {
  css(el, { opacity: o.toFixed(4), transform: tf, visibility: o <= 0.001 ? "hidden" : "visible" });
}

export const tr = (x = 0, y = 0, s = 1, r = 0) =>
  `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(5)}) rotate(${r.toFixed(3)}deg)`;

/** The first characters of s at progress p of typing it. */
export const typed = (s: string, p: number) => s.slice(0, Math.floor(clamp(p) * s.length + 1e-6));

/**
 * The length of the film in seconds. scripts/stage.mjs checks it against the end of the last scene
 * (DURATION in main.tsx, read from the built bundle) and writes it to assets/showcase/duration.txt.
 */
export const FILM_DURATION = 20.0;

/** A camera transform: perspective, then translate, rotations (degrees) and scale. */
export const cam = (o: { x?: number; y?: number; z?: number; s?: number; rx?: number; ry?: number; rz?: number; p?: number }) =>
  `perspective(${o.p ?? 2400}px) translate3d(${(o.x ?? 0).toFixed(2)}px, ${(o.y ?? 0).toFixed(2)}px, ${(o.z ?? 0).toFixed(2)}px) ` +
  `rotateX(${(o.rx ?? 0).toFixed(3)}deg) rotateY(${(o.ry ?? 0).toFixed(3)}deg) rotateZ(${(o.rz ?? 0).toFixed(3)}deg) scale(${(o.s ?? 1).toFixed(5)})`;

/** A beat pulse: 1 on beat m, decaying over the next `len` seconds. */
export const pulse = (t: number, m: number, len = 0.35) => {
  const d = t - tb(m);
  return d < 0 || d > len ? 0 : (1 - d / len) ** 2;
};

/** Seeks every CSS animation under root (spinners, shimmers) to the film time, paused. */
export function seekAnimations(root: HTMLElement, t: number) {
  for (const a of root.getAnimations({ subtree: true })) {
    // Scroll and view driven animations take a progress, not a time: leave them as they are.
    if (a.timeline && !(a.timeline instanceof DocumentTimeline)) continue;
    try {
      if (a.playState !== "paused") a.pause();
      a.currentTime = t * 1000;
    } catch {
      // One animation that cannot be seeked must never stop the rest of the frame.
    }
  }
}

/** The offset of el inside ancestor, in layout pixels (before any transform). */
export function offsetIn(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/**
 * Puts JavaScript entry animations of SVG groups (charts that grow from scale 0 or fade in) at
 * their end state. Animation libraries run them on their own frame loop, which the renderer's
 * virtual time does not advance, so left alone a bar chart stays empty in a sequential render
 * even though fresh page stills look right. The end state is the one the library would reach.
 */
export function settleMotion(root: HTMLElement) {
  root.querySelectorAll<SVGGElement>("svg g").forEach((g) => {
    const tf = g.style.transform;
    if (tf && /scale/.test(tf)) g.style.transform = tf.replace(/scale[XY]?\([^)]*\)/g, "").trim() || "none";
    const at = g.getAttribute("transform");
    if (at && /scale/.test(at)) g.setAttribute("transform", at.replace(/scale\([^)]*\)/g, "").trim());
    if (g.style.opacity && g.style.opacity !== "1") g.style.opacity = "1";
    if (g.getAttribute("opacity") === "0") g.setAttribute("opacity", "1");
  });
}
