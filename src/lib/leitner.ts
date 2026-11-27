import type { CardState } from "../types";
import { chapterById, flashcards } from "../data";
import { expectedAnswer, getQuestion } from "./quiz";
import { stripTags } from "./text";

export interface ReviewCard {
  id: string;
  state: CardState;
  question: string;
  /** Réponse en HTML simple */
  answer: string;
  source: string;
}

const cardIndex = Object.fromEntries(flashcards.map((f) => [f.id, f]));

/** Cartes du paquet : cartes de chapitre débloquées et questions manquées. */
export function buildDeck(flash: Record<string, CardState>): ReviewCard[] {
  const out: ReviewCard[] = [];
  for (const [id, state] of Object.entries(flash)) {
    if (id.startsWith("q:")) {
      const q = getQuestion(id.slice(2));
      if (q) out.push({ id, state, question: stripTags(q.q), answer: `<b>${expectedAnswer(q)}</b><br>${q.explain}`, source: "Question manquée" });
    } else {
      const f = cardIndex[id];
      if (f) out.push({ id, state, question: f.q, answer: f.a, source: chapterById[f.ch] ? `Chapitre ${chapterById[f.ch].n}` : "" });
    }
  }
  return out;
}

export const dueCards = (deck: ReviewCard[], now = Date.now()) => deck.filter((c) => c.state.due <= now);
