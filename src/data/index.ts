// Importation typée des données de contenu/donnees/. Aucun texte n'est écrit ici : on modifie les fichiers JSON.
// La forme des données est contrôlée par ./forme.ts (npm run check et npm run build).
import type { Chapter, DiceGame, ErfcsCase, Flashcard, GlossaryEntry, Program, Question, Reference, Scenario } from "../types";
import categories from "../../contenu/donnees/categories.json";
import chaptersData from "../../contenu/donnees/chapters.json";
import diceData from "../../contenu/donnees/dice.json";
import erfcsData from "../../contenu/donnees/erfcs.json";
import flashcardsData from "../../contenu/donnees/flashcards.json";
import glossaryData from "../../contenu/donnees/glossary.json";
import programsData from "../../contenu/donnees/programs.json";
import refsData from "../../contenu/donnees/refs.json";
import scenariosData from "../../contenu/donnees/scenarios.json";
import selfItemsData from "../../contenu/donnees/self-items.json";
import q01 from "../../contenu/donnees/questions/ch01.json";
import q02 from "../../contenu/donnees/questions/ch02.json";
import q03 from "../../contenu/donnees/questions/ch03.json";
import q04 from "../../contenu/donnees/questions/ch04.json";
import q05 from "../../contenu/donnees/questions/ch05.json";
import q06 from "../../contenu/donnees/questions/ch06.json";
import q07 from "../../contenu/donnees/questions/ch07.json";
import q08 from "../../contenu/donnees/questions/ch08.json";
import q09 from "../../contenu/donnees/questions/ch09.json";
import q10 from "../../contenu/donnees/questions/ch10.json";
import q11 from "../../contenu/donnees/questions/ch11.json";
import q12 from "../../contenu/donnees/questions/ch12.json";
import evaluation from "../../contenu/donnees/questions/evaluation.json";

export const chapters = chaptersData as unknown as Chapter[];
export const refs = refsData as unknown as Record<string, Reference>;
export const glossary = glossaryData as unknown as Record<string, GlossaryEntry>;
export const flashcards = flashcardsData as unknown as Flashcard[];
export const scenarios = scenariosData as unknown as Record<string, Scenario>;
export const programs = programsData as unknown as Program[];

/** Toutes les questions, dans l'ordre d'origine. */
export const allQuestions = [q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12, evaluation].flat() as unknown as Question[];

export const dice: DiceGame = {
  troubles: diceData.troubles.map((t) => t.nom),
  situations: diceData.situations as unknown as DiceGame["situations"]
};
export const erfcsCase = erfcsData as unknown as ErfcsCase;
export const ERFCS_DOMAINS = erfcsData.domaines.map((d) => d.nom);
export const selfItems = selfItemsData.map((i) => i.texte);
export const REF_CATEGORIES = categories.map((c): [string, string] => [c.id, c.nom]);

export const chapterById: Record<string, Chapter> = Object.fromEntries(chapters.map((c) => [c.id, c]));
