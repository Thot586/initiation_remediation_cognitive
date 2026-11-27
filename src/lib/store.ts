import { useSyncExternalStore } from "react";
import type { AppState, TabKey, Theme } from "../types";
import { flashcards } from "../data";

/* ---------------------------------------------------------------- stockage local (peut être indisponible) */
const KEY = "rc-initiation-v2";
const LEGACY_KEY = "rc-initiation-v1";
export const DAY = 86_400_000;
/** Intervalles des boîtes de Leitner, en jours */
export const INTERVALS = [0, 1, 3, 7, 16];

const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* stockage indisponible : l'état reste en mémoire */
    }
  }
};

const fresh = (): AppState => ({
  v: 2,
  quizzes: {},
  tabs: {},
  flash: {},
  self: {},
  notes: {},
  exam: { history: [] },
  theme: "auto",
  scale: 1
});

function load(): AppState {
  const raw = storage.get(KEY) ?? storage.get(LEGACY_KEY);
  if (!raw) return fresh();
  try {
    const p = JSON.parse(raw) as Partial<AppState>;
    const base = fresh();
    return {
      ...base,
      ...p,
      v: 2,
      exam: { ...base.exam, ...(p.exam ?? {}) },
      self: p.self ?? {},
      quizzes: p.quizzes ?? {},
      tabs: p.tabs ?? {},
      flash: p.flash ?? {},
      notes: p.notes ?? {}
    };
  } catch {
    return fresh();
  }
}

/* ---------------------------------------------------------------- magasin */
let state: AppState = load();
const listeners = new Set<() => void>();
let timer: number | undefined;

function persist() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => storage.set(KEY, JSON.stringify(state)), 150);
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => storage.set(KEY, JSON.stringify(state)));
}

export const getState = () => state;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function update(recipe: (s: AppState) => AppState) {
  const next = recipe(state);
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
  persist();
}

/** Lit une partie de l'état. Le sélecteur doit renvoyer une valeur existante ou primitive. */
/** État vierge, utilisé pour le rendu serveur et pendant l'hydratation (la progression enregistrée arrive juste après). */
const SERVER_STATE: AppState = fresh();

export function useAppState<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(SERVER_STATE));
}

/* ---------------------------------------------------------------- actions */
export function recordQuiz(id: string, score: number, n: number) {
  update((s) => {
    const prev = s.quizzes[id];
    return {
      ...s,
      quizzes: {
        ...s.quizzes,
        [id]: { done: true, last: score, best: Math.max(prev?.best ?? 0, score), first: prev?.first ?? score, n, at: Date.now() }
      }
    };
  });
}

export function markTab(ch: string, tab: TabKey) {
  if (state.tabs[ch]?.[tab]) return;
  update((s) => ({ ...s, tabs: { ...s.tabs, [ch]: { ...s.tabs[ch], [tab]: true } } }));
}

export function setResume(hash: string) {
  if (state.resume === hash) return;
  update((s) => ({ ...s, resume: hash }));
}

export function addMissedCard(questionId: string) {
  update((s) => ({ ...s, flash: { ...s.flash, ["q:" + questionId]: { box: 1, due: Date.now() + DAY, fromQ: questionId } } }));
}

/** Ajoute au paquet de révision les cartes d'un chapitre terminé. */
export function unlockChapterCards(ch: string) {
  const add = flashcards.filter((f) => f.ch === ch && !state.flash[f.id]);
  if (!add.length) return 0;
  update((s) => {
    const flash = { ...s.flash };
    add.forEach((f) => (flash[f.id] = { box: 1, due: Date.now() + DAY }));
    return { ...s, flash };
  });
  return add.length;
}

export function gradeCard(id: string, known: boolean) {
  update((s) => {
    const prev = s.flash[id];
    if (!prev) return s;
    const box = known ? Math.min(5, prev.box + 1) : 1;
    const due = Date.now() + INTERVALS[Math.max(1, box) - 1] * DAY + (box === 1 ? DAY : 0);
    return { ...s, flash: { ...s.flash, [id]: { ...prev, box, due } } };
  });
}

export function saveSelf(which: "before" | "after", values: Record<string, number>) {
  update((s) => ({ ...s, self: { ...s.self, [which]: values } }));
}

export function saveNote(key: string, text: string) {
  update((s) => ({ ...s, notes: { ...s.notes, [key]: text } }));
}

export function recordExam(score: number, posPart: number | null) {
  update((s) => ({
    ...s,
    exam: {
      history: [...s.exam.history, { at: Date.now(), score }],
      best: Math.max(s.exam.best ?? 0, score),
      last: score,
      posPart
    }
  }));
}

export function setTheme(theme: Theme) {
  update((s) => ({ ...s, theme }));
}
export function setScale(scale: number) {
  update((s) => ({ ...s, scale }));
}

export function resetAll() {
  storage.remove(KEY);
  storage.remove(LEGACY_KEY);
  update((s) => ({ ...fresh(), theme: s.theme, scale: s.scale }));
}

/* ---------------------------------------------------------------- dérivés */
export type ChapterStatus = "done" | "half" | "empty";
export function chapterStatus(s: AppState, ch: string): ChapterStatus {
  if (s.quizzes[`${ch}-post`]?.done) return "done";
  const t = s.tabs[ch];
  return t && Object.keys(t).length ? "half" : "empty";
}

/** Score de référence d'un quiz d'amorçage : le premier essai. */
export const firstScore = (s: AppState, id: string) => {
  const r = s.quizzes[id];
  return r?.done ? r.first ?? r.last : null;
};
