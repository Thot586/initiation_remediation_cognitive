import { TAB_KEYS, type TabKey } from "../types";

/**
 * Une page = un fichier HTML produit à l'avance (index.html, ch3.html, revisions.html…). Les 5 parties d'un chapitre
 * sont des ancres de sa page (ch3.html#cours). Les liens sont de vrais liens : ils marchent sans JavaScript.
 */
export interface Route {
  page: string;
  /** Partie du chapitre désignée par l'adresse */
  part: TabKey | null;
}

const isPart = (s: string): s is TabKey => (TAB_KEYS as readonly string[]).includes(s);

/** Sépare « ch3-cours » en chapitre et suite ; les autres identifiants sont des noms de page. */
function split(id: string): { page: string; rest: string } {
  const m = /^(ch\d+)(?:-(.+))?$/.exec(id);
  if (m) return { page: m[1], rest: m[2] ?? "" };
  return { page: !id || id === "index" ? "accueil" : id, rest: "" };
}

/** « ch3-cours », « #ch3-cours », « ch3.html » ou « revisions » → route. */
export function parseRoute(id: string): Route {
  const { page, rest } = split(id.replace(/^#\/?/, "").split("#")[0].replace(/\.html$/, ""));
  return { page, part: isPart(rest) ? rest : null };
}

export const pageFile = (page: string) => (page === "accueil" ? "index.html" : `${page}.html`);
export const glossaireHref = (sigle: string) => `${pageFile("glossaire")}#g-${encodeURIComponent(sigle)}`;

/**
 * Adresse d'une page : « ch3-cours » → ch3.html#cours ; « ch3-cours#ref-x » → ch3.html#ref-x ;
 * « ch8-def » (identifiant d'une fiche) → ch8.html#ch8-def.
 */
export function routeHref(to: string): string {
  const [id, anchor] = to.replace(/^#/, "").split("#");
  const { page, rest } = split(id.replace(/\.html$/, ""));
  const target = anchor || (isPart(rest) ? rest : rest ? id : "");
  return target ? `${pageFile(page)}#${target}` : pageFile(page);
}

export const chapterHref = (ch: string, part?: TabKey) => routeHref(part ? `${ch}-${part}` : ch);

/** Route de la page affichée (navigateur). */
export function currentRoute(): Route {
  const root = document.getElementById("root");
  if (root?.dataset.route) return parseRoute(root.dataset.route);
  const file = window.location.pathname.split("/").pop() ?? "";
  if (file && file !== "index.html") return parseRoute(file);
  return parseRoute(window.location.hash || "accueil");
}

/* ---------------------------------------------------------------- passage à retrouver après un changement de page */
const TARGET_KEY = "rc-cible";

export function keepTarget(text: string) {
  try {
    window.sessionStorage.setItem(TARGET_KEY, text);
  } catch {
    /* stockage indisponible : la page s'ouvre à l'ancre, sans surligner le passage */
  }
}

export function takePendingTarget(): string | null {
  try {
    const t = window.sessionStorage.getItem(TARGET_KEY);
    window.sessionStorage.removeItem(TARGET_KEY);
    return t;
  } catch {
    return null;
  }
}
