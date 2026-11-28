import type { ReactNode } from "react";

/** Étape d'une animation : début (secondes), titre court et sous-titre affiché pendant l'étape. */
export interface SceneStep {
  at: number;
  title: string;
  caption: string;
}

/** Animation pilotable : une image SVG calculée pour chaque instant t (secondes). */
export interface Scene {
  id: string;
  /** Titre affiché au-dessus du lecteur */
  title: string;
  /** Description de l'image finale, pour les lecteurs d'écran */
  desc: string;
  w: number;
  h: number;
  duration: number;
  steps: SceneStep[];
  Frame: (props: { t: number }) => ReactNode;
  /** Même animation recomposée en hauteur pour les écrans étroits (largeur 320 conseillée, hauteur ≤ 440). */
  narrow?: { w: number; h: number; Frame: (props: { t: number }) => ReactNode };
}

/** Fin de l'étape i. */
export const stepEnd = (s: Scene, i: number) => (i + 1 < s.steps.length ? s.steps[i + 1].at : s.duration);

/** Étape en cours à l'instant t (la dernière si t est à la fin). */
export function stepIndex(s: Scene, t: number) {
  let i = 0;
  while (i + 1 < s.steps.length && t >= s.steps[i + 1].at - 1e-6) i++;
  return i;
}

export const clock = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
