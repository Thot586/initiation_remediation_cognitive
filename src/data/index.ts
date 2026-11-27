import type { Chapter } from "../types";
import { chapters } from "./chapters";

export { chapters } from "./chapters";
export { refs } from "./refs";
export { glossary } from "./glossary";
export { flashcards } from "./flashcards";
export { scenarios } from "./scenarios";
export { dice } from "./dice";
export { erfcsCase } from "./erfcs";
export { programs } from "./programs";
export { selfItems } from "./self-items";
export { allQuestions } from "./questions/all";

export const chapterById: Record<string, Chapter> = Object.fromEntries(chapters.map((c) => [c.id, c]));

export const ERFCS_DOMAINS = [
  "Processus émotionnels",
  "Théorie de l’esprit",
  "Style attributionnel",
  "Perception et connaissances sociales"
] as const;

export const REF_CATEGORIES: [string, string][] = [
  ["all", "Tout"],
  ["textes", "Textes officiels et politiques"],
  ["rps", "Réhabilitation et rétablissement"],
  ["rc", "Cognition et remédiation"],
  ["outils", "Outils, ressources, formations"],
  ["pedago", "Pédagogie"]
];
