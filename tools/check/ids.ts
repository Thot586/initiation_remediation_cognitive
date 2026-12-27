// Identifiants connus de l'application, pour vérifier le contenu Markdown (tools/check/content.mjs).
import { allQuestions, glossary, refs, scenarios } from "../../src/data";
import { quizzes } from "../../src/lib/quiz";
import { schemas } from "../../src/illustrations/schemas";
import { scenes } from "../../src/illustrations/animations";
import { routes } from "../../src/ssr";
import { checkData } from "../../src/data/forme";

export const dataErrors = checkData();

export const ids = {
  refs: Object.keys(refs),
  terms: Object.keys(glossary),
  quizzes: Object.keys(quizzes),
  questions: allQuestions.map((q) => q.id),
  scenarios: Object.keys(scenarios),
  figures: Object.keys(schemas),
  animations: Object.keys(scenes),
  routes
};

/** Fiche du cours que vise chaque question. */
export const fiches = allQuestions.map((q) => ({ question: q.id, fiche: q.fiche }));
/** Image peinte en tête d'un cas à choix. */
export const imagesDesCas = Object.entries(scenarios).flatMap(([cas, { scene }]) => (scene ? [{ cas, image: scene.image }] : []));
/** Nombre de questions que les textes annoncent. */
export const counts = { final: quizzes.final.items.length, pos: quizzes.pos.items.length };
