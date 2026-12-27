/* Types partagés : contenu pédagogique, questions, état de progression. */

export interface Chapter {
  id: string;
  n: number;
  part: 1 | 2;
  time: string;
  short: string;
  title: string;
  desc: string;
}

export const TAB_KEYS = ["avant", "cours", "exercer", "verifier", "sources"] as const;
export const TAB_LABELS: Record<(typeof TAB_KEYS)[number], string> = { avant: "Avant", cours: "Cours", exercer: "S’exercer", verifier: "Vérifier", sources: "Sources" };
export type TabKey = (typeof TAB_KEYS)[number];

/* ---------------------------------------------------------------- références et glossaire */
export type RefCategory = "textes" | "rps" | "rc" | "outils" | "pedago";
export interface Reference {
  cat: RefCategory | string;
  type: string;
  short: string;
  cite: string;
  url?: string;
  urlLabel?: string;
  doi?: string;
  pmid?: string;
  note?: string;
}
export interface GlossaryEntry {
  /** Forme développée */
  x: string;
  /** Définition courte, facultative */
  d?: string;
}

/* ---------------------------------------------------------------- questions */
export type QuestionSet = "pre" | "post" | "act" | "pos" | "bilan" | "final";
interface QuestionBase {
  id: string;
  set: QuestionSet;
  ch: string;
  /** Mise en situation affichée au-dessus de la question */
  stem?: string;
  q: string;
  explain: string;
  /** Fiche du cours qui explique la notion (« ch3-psi ») */
  fiche: string;
  ref?: string[];
  /** Barème dans l'évaluation finale (1 par défaut) */
  pts?: number;
}
export interface SingleQuestion extends QuestionBase { type: "single"; options: string[]; answer: number; keepOrder?: boolean }
export interface MultiQuestion extends QuestionBase { type: "multi"; options: string[]; answer: number[]; keepOrder?: boolean }
export interface TrueFalseQuestion extends QuestionBase { type: "tf"; answer: number }
export interface OrderQuestion extends QuestionBase { type: "order"; items: string[] }
export interface MatchQuestion extends QuestionBase {
  type: "match";
  pairs: [string, string][];
  choices?: string[];
  keepChoiceOrder?: boolean;
}
export type Question = SingleQuestion | MultiQuestion | TrueFalseQuestion | OrderQuestion | MatchQuestion;

/** Réponse : index (choix unique, vrai/faux), index triés (choix multiples),
 *  ordre proposé (permutation des index), ou associations (une étiquette par ligne). */
export type Answer = number | number[] | (string | null)[] | null;

export interface QuizBank {
  id: string;
  title: string;
  items: string[];
  mode: "pre" | "post";
  ch?: string;
  /** Quiz de départ associé, pour calculer le gain */
  pre?: string;
  intro: string;
  next?: string;
  nextLabel?: string;
}

/* ---------------------------------------------------------------- activités complémentaires */
export interface Flashcard { id: string; ch: string; q: string; a: string }

export type ChoiceQuality = "best" | "ok" | "bad";
export interface ScenarioChoice { t: string; q: ChoiceQuality; fb: string; next?: string }
export interface ScenarioNode { step?: string; text: string; choices?: ScenarioChoice[]; end?: boolean }
export interface Scenario { title: string; start: string; end: string; scene?: ScenePeinte; nodes: Record<string, ScenarioNode> }

/** Une scène peinte : public/scenes/<image>.webp et <image>-petite.webp, la description pour les lecteurs d'écran, la légende affichée. */
export interface ScenePeinte { image: string; description: string; legende: string }

export interface DiceGame { troubles: string[]; situations: { t: string; cells: [string, string][] }[] }

export interface ErfcsItem { dom: number; theme: string; said: string; ref: [number, number, number] }
export interface ErfcsCase { items: ErfcsItem[]; comment: string }

export interface Program {
  id: string;
  name: string;
  line: string;
  tags: Record<"cible" | "format" | "support" | "public", string[]>;
  desc: string;
}

/* ---------------------------------------------------------------- recherche */
export interface SearchEntry {
  page: string;
  tab?: TabKey;
  /** Identifiant de la fiche qui contient le texte */
  ancre?: string;
  title: string;
  text: string;
}

/* ---------------------------------------------------------------- progression */
export interface QuizRecord { done: boolean; last: number; best: number; first: number; n: number; at: number }
export interface CardState { box: number; due: number; fromQ?: string }
export interface ExamRecord { history: { at: number; score: number }[]; best?: number; last?: number; posPart?: number | null }
export interface AppState {
  v: 2;
  quizzes: Record<string, QuizRecord>;
  tabs: Record<string, Partial<Record<TabKey, boolean>>>;
  flash: Record<string, CardState>;
  self: { before?: Record<string, number>; after?: Record<string, number> };
  notes: Record<string, string>;
  exam: ExamRecord;
  scale: number;
  /** Dernière page de cours visitée, pour reprendre */
  resume?: string;
}
