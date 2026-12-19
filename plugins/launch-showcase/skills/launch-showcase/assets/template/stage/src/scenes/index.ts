// The film in order. Scenes later in the list are drawn above earlier ones, so a scene that starts
// before the previous one ends must be transparent (or opacity 0) until its own beat.
import type { Scene } from "../scene";
import { demo } from "./demo";
import { FILM_DURATION } from "../kit";
import { statement } from "./statement";

export const SCENES: Scene[] = [
  statement("open", 0, 8, [
    { text: { en: "Every component", es: "Cada componente" }, at: 1 },
    { text: { en: "in every state", es: "en cada estado" }, at: 4, italic: true },
  ]),
  demo,
  // The closing card holds to the film's end (scripts/stage.mjs checks that nothing shows after it).
  statement("close", 28, 34, [
    { text: { en: "Built for", es: "Hecho para" }, at: 28.5 },
    { text: { en: "your team", es: "tu equipo" }, at: 30, italic: true },
  ], { until: FILM_DURATION }),
];
