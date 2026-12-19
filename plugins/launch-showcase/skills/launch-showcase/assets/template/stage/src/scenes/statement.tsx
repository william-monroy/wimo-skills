// A statement card: a light serif on the dark brand surface, one line per beat, the twist in
// italic. Used for the stop bars and breaks of the music, where the edit breathes.
import { css, ease, lerp, one, prog, show, tb } from "../kit";
import type { Lang, Scene } from "../scene";

export interface Line {
  /** The words of the line per language. */
  text: Record<Lang, string>;
  /** The beat the line appears on. */
  at: number;
  italic?: boolean;
}

/** The dark brand surface and its glow; set them to the brand's own colors. */
const SURFACE = "#14161c";
/** The accent of the eyebrow. */
const ACCENT = "#a9c7ff";
const GLOW = "radial-gradient(60% 55% at 50% 115%, rgba(70, 110, 220, 0.45), transparent 70%)";

export function statement(id: string, fromBeat: number, toBeat: number, lines: Line[], opts: { eyebrow?: Record<Lang, string>; size?: number; until?: number } = {}): Scene {
  const size = opts.size ?? 112;
  const from = tb(fromBeat) - 0.05;
  // `until` (seconds) holds the card past its last beat, for example to the film's end.
  const to = opts.until ?? tb(toBeat);
  return {
    id,
    from,
    to,
    opaque: true,
    view: (lang) => (
      <div className="absolute inset-0 overflow-hidden" style={{ background: SURFACE }}>
        <div data-k="aurora" className="absolute inset-0" style={{ background: GLOW }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center" data-k="block">
          {opts.eyebrow ? (
            <div data-k="eyebrow" className="sc-eyebrow mb-10" style={{ color: ACCENT, fontSize: 22 }}>
              {opts.eyebrow[lang]}
            </div>
          ) : null}
          {lines.map((l, i) => (
            <div key={i} data-k="line" className={`sc-statement${l.italic ? " sc-italic" : ""}`} style={{ fontSize: size }}>
              {l.text[lang]}
            </div>
          ))}
        </div>
      </div>
    ),
    paint(t, el) {
      const inP = ease.out3(prog(t, from, from + 0.35));
      const outP = ease.in3(prog(t, to - 0.22, to));
      css(one(el, "aurora"), { opacity: (0.55 * inP * (1 - outP)).toFixed(4) });
      const eyebrow = el.querySelector<HTMLElement>('[data-k="eyebrow"]');
      if (eyebrow) show(eyebrow, inP * (1 - outP), `translateY(${lerp(10, 0, inP).toFixed(2)}px)`);
      const nodes = el.querySelectorAll<HTMLElement>('[data-k="line"]');
      lines.forEach((l, i) => {
        const p = ease.out4(prog(t, tb(l.at) - 0.04, tb(l.at) + 0.5));
        const node = nodes[i];
        show(node, p * (1 - outP), `translateY(${lerp(34, 0, p).toFixed(2)}px) scale(${lerp(1, 1.04, outP).toFixed(5)})`);
        css(node, { filter: p < 1 ? `blur(${lerp(10, 0, p).toFixed(2)}px)` : "none" });
      });
    },
  };
}
