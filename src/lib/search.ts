import { searchIndex } from "../content";
import type { SearchEntry } from "../types";

/* Recherche plein texte dans tout le module (index construit à partir du contenu). */

/** Normalisation caractère pour caractère : la position d'un mot reste la même que dans le texte d'origine. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’'  ]/g, " ");

const folded = searchIndex.map((e) => fold(e.text));

export interface Hit {
  entry: SearchEntry;
  /** Extrait : morceaux alternés texte simple / texte trouvé */
  parts: { text: string; mark: boolean }[];
  cut: { before: boolean; after: boolean };
}

export function search(query: string, limit = 40): Hit[] {
  const words = fold(query).trim().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (let i = 0; i < searchIndex.length && hits.length < limit; i++) {
    const f = folded[i];
    if (!words.every((w) => f.includes(w))) continue;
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
  const candidates = root.querySelectorAll("h2, h3, h4, p, li, summary, dd, td, .acc__title, .myth__claim");
  for (const el of Array.from(candidates)) {
    const t = fold(plainText(el)).replace(/\s+/g, " ");
    if (t.includes(target)) return el;
  }
  return null;
}

/** Texte d'un élément sans les appels de référence ni les notes de marge. */
function plainText(el: Element): string {
  let out = "";
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.parentElement?.closest(".cite, .sidenote")) out += n.textContent;
  }
  return out;
}
