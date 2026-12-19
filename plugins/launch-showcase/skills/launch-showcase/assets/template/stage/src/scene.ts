import type { ReactNode } from "react";

/** The languages of the film; add more as needed, with their copy in every scene. */
export type Lang = "en" | "es";

/**
 * One scene of the showcase: its window in the film (seconds), its view (the product's real
 * components), the discrete state of those components at time t (selected keys, values, typed
 * text, locale, theme: passed as props, so the components draw their own states) and the painter,
 * which sets the continuous things (camera, transforms, opacity) from t after the view is current.
 */
export interface Scene<S = unknown> {
  id: string;
  from: number;
  to: number;
  /** The scene covers the whole frame (a statement card): what is drawn below it does not show. */
  opaque?: boolean;
  state?: (t: number, lang: Lang) => S;
  view: (lang: Lang, state: S) => ReactNode;
  paint: (t: number, el: HTMLElement, lang: Lang) => void;
}

/** Declares a scene with its state type checked. */
export const scene = <S,>(s: Scene<S>) => s as unknown as Scene;
