// Entry of the stage. `ShowcaseStage.mount(el, lang)` renders every scene's real components into
// `el` and returns the painter the composition calls on every seek. Each scene has its own React
// root: on a seek the active scenes get their state for that time as props, are rendered
// synchronously when it changed, and then painted. Nothing reads the clock, so every frame is a
// function of the film time alone.
import "./stage.css";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { setup, wrap } from "./integrations";
import { css, seekAnimations, settleMotion } from "./kit";
import type { Lang } from "./scene";
import { SCENES } from "./scenes";

export const DURATION = SCENES.reduce((d, s) => Math.max(d, s.to), 0);
export { FILM_DURATION } from "./kit";
/** The scenes' windows in drawing order, for the checks of scripts/stage.mjs. */
export const WINDOWS = SCENES.map(({ id, from, to, opaque }) => ({ id, from, to, opaque: !!opaque }));

let ready = false;

export function mount(el: HTMLElement, lang: Lang = "en") {
  // Global switches run on the first mount, not when the bundle loads: scripts/stage.mjs loads
  // the bundle outside a page to read the film's length.
  if (!ready) {
    setup();
    ready = true;
  }
  const slots = SCENES.map((s) => {
    const node = document.createElement("section");
    node.className = "sc-scene stage";
    node.dataset.scene = s.id;
    node.dataset.theme = "light";
    node.style.visibility = "hidden";
    el.appendChild(node);
    return { s, node, root: createRoot(node) as Root, key: "" };
  });

  function render(slot: (typeof slots)[number], t: number) {
    const state = slot.s.state ? slot.s.state(t, lang) : null;
    const key = JSON.stringify(state);
    if (key === slot.key) return;
    slot.key = key;
    flushSync(() => slot.root.render(wrap(lang, slot.s.view(lang, state))));
  }
  // Every scene is rendered once up front, at its first frame, so the DOM is complete (and charts
  // measured) before the first seek.
  for (const slot of slots) render(slot, slot.s.from);

  /** Paints the frame at film time t: each scene in its window, the others hidden. */
  function paint(t: number) {
    for (const slot of slots) {
      const on = t >= slot.s.from && t < slot.s.to;
      // A child painted with visibility: visible shows through a hidden parent, so an inactive
      // scene is also clipped away, which nothing inside can escape and which keeps its layout.
      css(slot.node, { visibility: on ? "visible" : "hidden", clipPath: on ? "none" : "inset(50%)" });
      if (!on) continue;
      render(slot, t);
      try {
        slot.s.paint(t, slot.node, lang);
        seekAnimations(slot.node, t);
        settleMotion(slot.node);
      } catch (e) {
        // Logged, so a render shows it, and the other scenes of the frame still paint.
        console.error(`[stage] ${slot.s.id} at ${t.toFixed(3)} s:`, e);
      }
    }
  }
  return { duration: DURATION, paint, scenes: SCENES.map((s) => ({ id: s.id, from: s.from, to: s.to })) };
}
