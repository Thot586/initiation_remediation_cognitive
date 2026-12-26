import { chapterContent, titleOf } from "../content";
import type { SearchEntry } from "../types";

/* Recherche plein texte dans tout le module. L'index (construit à partir du contenu) est un fichier à part,
   chargé la première fois que l'on ouvre la recherche : les pages s'ouvrent sans le télécharger ni le préparer. */

/** Normalisation caractère pour caractère : la position d'un mot reste la même que dans le texte d'origine. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’'  ]/g, " ");

type RawEntry = Omit<SearchEntry, "title">;
let searchIndex: SearchEntry[] = [];
let folded: string[] = [];

/** Titre de chaque fiche, pour placer d'abord les fiches qui portent le mot cherché. */
const titres = new Map(
  Object.values(chapterContent).flatMap((c) => c.plan.groupes.flatMap((g) => g.fiches.map((f): [string, string] => [f.id, fold(f.titre.replaceAll("\u2060", ""))])))
);
let loading: Promise<void> | null = null;

const ready = (raw: RawEntry[]) => {
  searchIndex = raw.map((e) => ({ ...e, title: titleOf(e.page) }));
  folded = searchIndex.map((e) => fold(e.text));
};

/** Charge l'index une fois (script désigné par <html data-recherche>, ou déjà posé dans la page en développement). */
export function loadSearch(): Promise<void> {
  if (loading) return loading;
  const w = window as unknown as { __rcRecherche?: RawEntry[] };
  loading = new Promise<void>((resolve, reject) => {
    if (w.__rcRecherche) {
      ready(w.__rcRecherche);
      resolve();
      return;
    }
    const src = document.documentElement.dataset.recherche;
    if (!src) {
      reject(new Error("Index de recherche introuvable"));
      return;
    }
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = () => {
      ready(w.__rcRecherche ?? []);
      resolve();
    };
    tag.onerror = () => reject(new Error("Index de recherche indisponible"));
    document.head.appendChild(tag);
  }).catch((e: unknown) => {
    loading = null; // nouvel essai à la prochaine ouverture
    throw e;
  });
  return loading;
}

export interface Hit {
  entry: SearchEntry;
  /** Extrait : morceaux alternés texte simple / texte trouvé */
  parts: { text: string; mark: boolean }[];
  cut: { before: boolean; after: boolean };
}

export function search(query: string, limit = 40): Hit[] {
  const words = fold(query).trim().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const nomme = (i: number) => {
    const titre = titres.get(searchIndex[i].ancre ?? "") ?? "";
    return words.every((w) => titre.includes(w)) ? 0 : 1;
  };
  const found = folded.flatMap((f, i) => (words.every((w) => f.includes(w)) ? [i] : []));
  found.sort((a, b) => nomme(a) - nomme(b));
  const hits: Hit[] = [];
  for (const i of found.slice(0, limit)) {
    const f = folded[i];
    const text = searchIndex[i].text;
    const first = f.indexOf(words[0]);
    const start = Math.max(0, first - 60);
    const end = Math.min(text.length, start + 190);
    const ranges: [number, number][] = [];
    for (const w of words) {
      let p = f.indexOf(w, start);
      while (p >= 0 && p < end) {
        ranges.push([p, Math.min(end, p + w.length)]);
        p = f.indexOf(w, p + w.length);
      }
    }
    ranges.sort((a, b) => a[0] - b[0]);
    const parts: Hit["parts"] = [];
    let cur = start;
    for (const [a, b] of ranges) {
      if (a < cur) continue;
      if (a > cur) parts.push({ text: text.slice(cur, a), mark: false });
      parts.push({ text: text.slice(a, b), mark: true });
      cur = b;
    }
    if (cur < end) parts.push({ text: text.slice(cur, end), mark: false });
    hits.push({ entry: searchIndex[i], parts, cut: { before: start > 0, after: end < text.length } });
  }
  return hits;
}

/** Retrouve dans la page l'élément qui contient le texte d'un résultat. */
export function findTextElement(root: ParentNode, text: string): Element | null {
  const target = fold(text).replace(/\s+/g, " ").slice(0, 80);
  const candidates = root.querySelectorAll("h1, h2, h3, h4, p, li, dt, dd, td, summary");
  for (const el of Array.from(candidates)) {
    const t = fold(plainText(el)).replace(/\s+/g, " ");
    if (t.includes(target)) return el;
  }
  return null;
}

/** Texte d'un élément sans les appels de référence. */
function plainText(el: Element): string {
  let out = "";
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.parentElement?.closest(".cite")) out += n.textContent?.replaceAll("\u2060", "");
  }
  return out;
}
