# The stage: real components, frame by frame

## How it fits together

- `stage/` is a React app built by Vite into one IIFE (`assets/showcase/stage/stage.js`, global
  `ShowcaseStage`) and one stylesheet. No dev server, no network at render time.
- `sequences/showcase.html` registers one paused GSAP timeline in `window.__timelines["main"]`
  right away, and declares the async setup as `window.__hf.buildReady.showcase`: it loads the
  fonts, then mounts the stage (so components measure text with the right font) and paints the
  first frame. HyperFrames awaits that promise before the first frame. Every timeline update
  calls `stage.paint(t)` with the time snapped to the frame. Setup never awaits
  `requestAnimationFrame`: during a render animation frames wait for the first frame, and the
  render would wait 45 s per span for the timeline.
- `scripts/stage.mjs` builds the stage and checks it from the bundle: `FILM_DURATION` equals the
  end of the last scene, and no scene shows again after a full frame scene that covered it ends
  (a scene with `opaque: true`; every `statement()` is). Hold a closing card to the end with
  `statement(..., { until: FILM_DURATION })`. Global switches run in `setup()` on the first
  mount, so the bundle loads outside a page; if a library still touches the DOM when imported,
  the checks are skipped with a warning and the length comes from `kit.ts`.
- `render.mjs` renders the film in spans (25 s by default), each a separate HyperFrames render of
  a mount under `.hyperframes/mount/`, with the span's start passed in `span.js`.

## A scene

```tsx
export const demo = scene<State>({
  id: "demo",
  from: tb(8),            // seconds, always from beats
  to: tb(28),
  state,                  // (t, lang) => discrete state; the scene re-renders only when it changes
  view: (lang, st) => <View lang={lang} st={st} />,   // the real components, driven by props
  paint,                  // (t, el, lang) => camera, entrances, anything continuous
});
```

- Mark the elements `paint` moves with `data-k="name"` and get them with `one(el, "name")` or
  `all(el, "name")` (cached). For elements React may replace, use `sel`/`selAll` (not cached).
- Camera: one wrapper per scene, `css(cam, { transform: cam({ s, x, y, rx, ry, rz }) })`. Start
  close and tilted, settle on a beat, drift slowly after it. Center wrappers with flexbox
  (`absolute inset-0 flex items-center justify-center`) instead of fixed offsets, so a component
  that grows stays centred.
- States a user would cause (hover, press, focus, drag) are set by hand in `paint` with the
  attributes the library styles: `data-pressed`, `data-hovered`, `data-focus-visible`,
  `data-dragging`, `data-drop-target`, `data-selected`.
- Something must change on every beat. Use `pulse(t, beat)` for accents and `typed(s, p)` for text.

## Wiring the library

- `stage/ui.config.json`, `"mode": "npm"`: the library is a dependency of the project.
- `"mode": "source"`: the library is resolved from a checkout's source (`root`, `packages` map,
  `toolchain` package whose node_modules provide React). One React for stage and library; the
  library's unreleased work can be filmed.
- `stage/src/integrations.tsx`: providers (`I18nProvider` with the film's locale for React Aria
  libraries) and global switches (for motion: `MotionGlobalConfig.skipAnimations = true`, imported
  from the very copy of `motion-utils` the library resolves).
- `stage/src/stage.css`: import the library's stylesheet and add `@source` lines for every folder
  whose classes Tailwind must see.

## Traps and their fixes (all met on a real film)

| Symptom | Cause | Fix |
| --- | --- | --- |
| Earlier scenes show through as faint ghosts in a render, never in stills | A child painted with `visibility: visible` shows through a hidden parent | Hide inactive scenes and also clip them (`clip-path: inset(50%)`); `main.tsx` does it |
| Bar or donut charts empty in a render, fine in stills | Entry animations run on the animation library's frame loop, which virtual time does not advance | Skip them globally and settle them on every paint (`settleMotion`) |
| From some frame on, the whole span freezes | One exception in `paint` (for example seeking a scroll driven animation by time) stops the frame | Seek only document timeline animations; wrap each scene's paint in try and catch (`main.tsx`) |
| Charts restart or morph from zero | Data passed with a new identity on every render | Keep data at module level, one constant per language |
| A gray frame between a dark and a light scene | A dissolve mixes them | Hard cut on the beat: opacity 0 then 1, never a crossfade between light and dark |
| An empty frame before a scene's first element | The scene starts before its beat with nothing visible and covers the previous one | Start scenes on their beat, or keep them transparent until it |
| A dragged card copy loses its styles | The copy lives outside the component's root, where size and theme variables are scoped | Append the copy inside the component's root element |
| The carried copy is cut off at the board's edge | Scrolling containers (`overflow-x: auto`) clip in both directions | Set `overflow: visible` on that root in the film; nothing scrolls in a render |
| Cards with large empty areas | Fixed grid rows and heights | Size cards to their content: masonry columns or `items-start` grids |
| Charts cut at the bottom of their card | Fixed card height with a plot height that does not fit legend and axis | Let the card take the chart's height; set the chart `height` only |
| Images missing in the render | Remote URLs | Download once into `assets/showcase/` and reference them relatively |
| A color looks wrong in one mode | A token of the library | Swap the variant in the film, note the token and value for the library's owners |

## From the demo to your film

- Replace the demo: add your scenes to `stage/src/scenes/`, change the imports and the list in
  `stage/src/scenes/index.ts`, and delete `demo.tsx`.
- Put in the brand's colors: `SURFACE`, `ACCENT` and `GLOW` in `stage/src/scenes/statement.tsx`, and the
  background of the page in `sequences/showcase.html`.
- Stills land in `.hyperframes/stills/<lang>/` (or in `--stills-dir`), one `frame-NN-at-<t>s.png` per
  time and a contact sheet. With `--open-at`, `<t>` counts from there.

## Fonts

`sequences/showcase.html` declares `ShowcaseSans`, `ShowcaseMono` and `ShowcaseSerif`; point
them at the brand's files in `assets/showcase/fonts/` and keep licensed fonts out of public
repositories. A missing font silently falls back: check the stills. If the library's stylesheet
names a font of its own, set that variable to one of these families in the `@theme inline` block of
`stage/src/stage.css`; otherwise HyperFrames looks for a substitute on the network.
