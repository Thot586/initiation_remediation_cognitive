import { chapterContent, pageContent } from "../content";
import { chapterById, chapters } from "../data";
import { pageFile } from "../lib/router";
import { chapterStatus } from "../lib/store";
import type { AppState } from "../types";

/** Le cours dans l'ordre : test de positionnement, chapitres 1 à 6, bilan, chapitres 7 à 12, évaluation finale. */
export const PARCOURS: string[] = ["positionnement", ...chapters.flatMap((c) => (c.n === 6 ? [c.id, "bilan1"] : [c.id])), "final"];

export function etape(page: string) {
  const ch = chapterById[page];
  return {
    page,
    n: ch?.n,
    nom: ch ? chapterContent[page].plan.nom : pageContent[page].title,
    duree: ch?.time,
    href: pageFile(page)
  };
}

export function voisins(page: string) {
  const i = PARCOURS.indexOf(page);
  return i < 0 ? null : { avant: i > 0 ? etape(PARCOURS[i - 1]) : null, apres: i < PARCOURS.length - 1 ? etape(PARCOURS[i + 1]) : null };
}

/** « Terminé », « Commencé » ou rien, d'après ce qui est enregistré dans le navigateur. */
export function etat(s: AppState, page: string): "" | "Terminé" | "Commencé" {
  if (page === "positionnement") return s.quizzes.pos?.done ? "Terminé" : "";
  if (page === "bilan1") return s.quizzes.bilan1?.done ? "Terminé" : "";
  if (page === "final") return s.exam.best != null ? "Terminé" : "";
  const st = chapterStatus(s, page);
  return st === "done" ? "Terminé" : st === "half" ? "Commencé" : "";
}
