// Identifiants connus de l'application, pour vérifier le contenu Markdown (tools/check/content.mjs).
import { allQuestions, glossary, refs, scenarios } from "../../src/data";
import { quizzes } from "../../src/lib/quiz";
import { schemas } from "../../src/illustrations/schemas";
import { scenes } from "../../src/illustrations/animations";
import { routes } from "../../src/ssr";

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
