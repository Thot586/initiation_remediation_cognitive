import type { Answer, MatchQuestion, Question, QuizBank } from "../types";
import { allQuestions, chapterById, chapters } from "../data";
import { routeHref } from "./router";

export const questionById: Record<string, Question> = Object.fromEntries(allQuestions.map((q) => [q.id, q]));
export const getQuestion = (id: string): Question | undefined => questionById[id];

export const chapterLabel = (ch: string) => {
  const c = chapterById[ch];
  return c ? `Chapitre ${c.n}. ${c.short}` : "Transversal";
};
export const questionLink = (q: Question) => (chapterById[q.ch] ? routeHref(`${q.ch}-cours`) : undefined);

/* ---------------------------------------------------------------- banques de questions */
const bySet = (set: Question["set"], ch?: string) =>
  allQuestions.filter((q) => q.set === set && (!ch || q.ch === ch)).map((q) => q.id);

export const quizzes: Record<string, QuizBank> = {};
chapters.forEach((c, i) => {
  const pre = bySet("pre", c.id);
  const post = bySet("post", c.id);
  const next = chapters[i + 1];
  quizzes[`${c.id}-pre`] = {
    id: `${c.id}-pre`,
    title: "Quiz d’amorçage",
    items: pre,
    mode: "pre",
    ch: c.id,
    intro:
      "Répondez sans chercher : se tromper ici n’a aucune conséquence et aide à mieux retenir le cours (effet de pré-test). Vos réponses serviront de point de comparaison."
  };
  quizzes[`${c.id}-post`] = {
    id: `${c.id}-post`,
    title: "Quiz de fin de chapitre",
    items: pre.concat(post),
    mode: "post",
    pre: `${c.id}-pre`,
    ch: c.id,
    intro:
      "Les questions du quiz d’amorçage reviennent, mélangées à de nouvelles questions. Chaque erreur rejoint vos cartes de révision.",
    next: routeHref(c.n === 6 ? "bilan1" : next ? `${next.id}-avant` : "final"),
    nextLabel: c.n === 6 ? "Faire le bilan de la partie I" : next ? "Chapitre suivant" : "Passer l’évaluation finale"
  };
});
quizzes.pos = {
  id: "pos",
  title: "Test de positionnement",
  items: bySet("pos"),
  mode: "pre",
  intro:
    "Dix questions couvrant tout le module. Répondez spontanément : elles reviendront dans l’évaluation finale pour mesurer votre progression.",
  next: routeHref("ch1-avant"),
  nextLabel: "Commencer le chapitre 1"
};
quizzes.bilan1 = {
  id: "bilan1",
  title: "Bilan de la partie I",
  items: bySet("bilan"),
  mode: "post",
  intro:
    "Questions mélangées sur les chapitres 1 à 6, souvent sous forme de situations. Alterner les thèmes demande plus d’effort mais améliore la rétention.",
  next: routeHref("ch7-avant"),
  nextLabel: "Commencer la partie II"
};
quizzes.final = {
  id: "final",
  title: "Évaluation finale",
  items: bySet("pos").concat(bySet("final")),
  mode: "post",
  intro: ""
};

export const totalQuestions = allQuestions.length;

/* ---------------------------------------------------------------- tirage */
/** Générateur pseudo-aléatoire reproductible (même graine, même suite) : le premier affichage est identique côté serveur et côté navigateur. */
export function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rand: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Ordre d'affichage des options (mélangées sauf si l'ordre a un sens). */
export function optionOrder(q: Question, rand: () => number = Math.random): number[] {
  if (q.type === "tf") return [0, 1];
  if (q.type === "single" || q.type === "multi") {
    const idx = q.options.map((_, i) => i);
    return q.keepOrder ? idx : shuffle(idx, rand);
  }
  return [];
}

/** Ordre de départ d'une question à remettre dans l'ordre : jamais déjà résolu. */
export function initialOrder(n: number, rand: () => number = Math.random): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  let s = shuffle(idx, rand);
  if (n > 1 && s.every((v, i) => v === i)) s = s.reverse();
  return s;
}

export function matchChoices(q: MatchQuestion): string[] {
  const rights = q.choices ?? Array.from(new Set(q.pairs.map((p) => p[1])));
  return q.keepChoiceOrder ? rights : rights.slice().sort((a, b) => a.localeCompare(b, "fr"));
}

/* ---------------------------------------------------------------- correction */
export const TRUE_FALSE = ["Vrai", "Faux"];

/** Score entre 0 et 1. Choix multiples : crédit partiel, une case fausse annule une case juste. */
export function scoreAnswer(q: Question, a: Answer): number {
  if (a == null) return 0;
  switch (q.type) {
    case "single":
    case "tf":
      return a === q.answer ? 1 : 0;
    case "multi": {
      if (!Array.isArray(a)) return 0;
      const good = new Set(q.answer);
      let tp = 0;
      let fp = 0;
      (a as number[]).forEach((i) => (good.has(i) ? tp++ : fp++));
      return Math.max(0, (tp - fp) / good.size);
    }
    case "order": {
      if (!Array.isArray(a)) return 0;
      const ok = (a as number[]).filter((v, i) => v === i).length;
      return ok / q.items.length;
    }
    case "match": {
      if (!Array.isArray(a)) return 0;
      const ok = q.pairs.filter((p, i) => (a as (string | null)[])[i] === p[1]).length;
      return ok / q.pairs.length;
    }
  }
}

export function isAnswered(q: Question, a: Answer): boolean {
  if (a == null) return false;
  if (q.type === "match") return Array.isArray(a) && (a as (string | null)[]).some((x) => x);
  if (Array.isArray(a)) return q.type === "order" ? true : a.length > 0;
  return true;
}

/** Réponse attendue, en texte (peut contenir des balises simples). */
export function expectedAnswer(q: Question): string {
  switch (q.type) {
    case "single":
      return q.options[q.answer];
    case "tf":
      return TRUE_FALSE[q.answer];
    case "multi":
      return q.answer.map((i) => q.options[i]).join(" ; ");
    case "order":
      return q.items.map((t, i) => `${i + 1}. ${t}`).join(" ; ");
    case "match":
      return q.pairs.map((p) => `${p[0]} : ${p[1]}`).join(" ; ");
  }
}

export type FeedbackKind = "ok" | "part" | "ko";
export const feedbackKind = (score: number): FeedbackKind => (score >= 0.999 ? "ok" : score > 0 ? "part" : "ko");
