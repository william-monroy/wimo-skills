// An example product scene, made of plain elements so the template renders before any library is
// wired. Replace the markup with the product's real components and keep the pattern:
// - `state(t)` returns the discrete state at t (which toggles are on, what is typed); the scene is
//   re-rendered only when it changes, so components draw their own states from props;
// - `paint(t)` sets the continuous things: the camera, entrances, the moving thumb of a toggle;
// - every time is a beat of the music (tb), and something changes on every beat.
import { FILM_DURATION, all, cam, css, ease, lerp, one, prog, show, tb, typed } from "../kit";
import { type Lang, scene } from "../scene";

const COPY = {
  en: { title: "Notifications", rows: ["Payment reminders", "Renewal notices", "Weekly summary"], search: "Search reminders" },
  es: { title: "Notificaciones", rows: ["Recordatorios de pago", "Avisos de renovación", "Resumen semanal"], search: "Buscar recordatorios" },
} as const;

/** The first beat of the scene; each row turns on one beat after the other. */
const M0 = 8;
const ON = [M0 + 2, M0 + 3, M0 + 4];

interface State {
  on: boolean[];
  query: string;
}

function state(t: number, lang: Lang): State {
  const c = COPY[lang];
  return { on: ON.map((m) => t >= tb(m)), query: typed(c.search, prog(t, tb(M0 + 6), tb(M0 + 10))) };
}

function View({ lang, st }: { lang: Lang; st: State }) {
  const c = COPY[lang];
  return (
    <div className="absolute inset-0" style={{ background: "#f4f4f2" }}>
      <div data-k="cam" className="absolute left-0 right-0 flex justify-center" style={{ top: 300 }}>
        <div className="sc-card" style={{ width: 640 }}>
          <div className="mb-4 text-lg font-semibold">{c.title}</div>
          <div className="mb-4 rounded-lg border border-neutral-200 px-3 py-2 text-neutral-500">{st.query || "\u00a0"}</div>
          {c.rows.map((row, i) => (
            <div key={row} data-k="row" className="flex items-center justify-between border-t border-neutral-100 py-3">
              <span>{row}</span>
              <span data-k="track" data-on={st.on[i] ? "" : undefined} className="relative inline-block h-7 w-12 rounded-full" style={{ background: st.on[i] ? "#1c2230" : "#d9d9d9" }}>
                <span data-k="thumb" className="absolute top-1 h-5 w-5 rounded-full bg-white" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function paint(t: number, el: HTMLElement) {
  const p = prog(t, tb(M0), tb(M0 + 12));
  // A macro on the first toggle, then a pull back with a 3D tilt that settles on the beat.
  const back = ease.io3(prog(t, tb(M0 + 4), tb(M0 + 6)));
  css(one(el, "cam"), { transform: cam({ s: lerp(2.6, 1.3, back) * (1 + 0.03 * p), x: lerp(-380, 0, back), y: lerp(160, 0, back), rx: lerp(14, 6, back), ry: lerp(-18, -6, back) }) });
  all(el, "row").forEach((row, i) => {
    const q = ease.out3(prog(t, tb(M0 + i * 0.5) - 0.05, tb(M0 + i * 0.5) + 0.35));
    show(row, q, `translateY(${lerp(18, 0, q).toFixed(2)}px)`);
  });
  all(el, "thumb").forEach((thumb, i) => {
    const k = ease.outBack(prog(t, tb(ON[i]), tb(ON[i]) + 0.22));
    css(thumb, { left: `${lerp(4, 24, k).toFixed(2)}px` });
  });
}

// The last scene ends where the film does (scripts/stage.mjs checks it).
export const demo = scene<State>({ id: "demo", from: tb(M0), to: FILM_DURATION, state, view: (lang, st) => <View lang={lang} st={st} />, paint });
