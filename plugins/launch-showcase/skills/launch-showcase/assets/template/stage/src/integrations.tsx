// What the stage needs from the component library itself. Edit for your library:
//
// - `wrap`: the providers every scene is rendered in (locale, theme, router). For React Aria based
//   libraries: `<I18nProvider locale={LOCALES[lang]}>{node}</I18nProvider>` from
//   "react-aria-components".
// - `setup`: global switches that make the library deterministic, run once before mounting. For
//   libraries animated with motion (framer-motion), skip its animations so they end at once:
//     import { MotionGlobalConfig } from "motion-utils";   // the copy the library itself uses
//     MotionGlobalConfig.skipAnimations = true;
//   kit.ts settleMotion() then puts any entry that still waits on motion's frame loop at its end.
import type { ReactNode } from "react";
import type { Lang } from "./scene";

export const LOCALES: Record<Lang, string> = { en: "en-US", es: "es-MX" };

export function wrap(_lang: Lang, node: ReactNode): ReactNode {
  return node;
}

export function setup() {}
