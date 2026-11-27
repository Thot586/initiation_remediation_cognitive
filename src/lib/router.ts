import { TAB_KEYS, type TabKey } from "../types";

/**
 * Routage par pages : chaque étape a son propre fichier HTML, produit à l'avance
 * (index.html pour l'accueil, ch3-cours.html, revisions.html…). Les liens sont de vrais liens :
 * ils fonctionnent aussi sans JavaScript.
 */
export interface Route {
  page: string;
  tab: TabKey | null;
}

/** « ch3-cours », « #ch3-cours », « ch3-cours.html » ou « revisions » → route. */
export function parseRoute(id: string): Route {
  const s = (id || "").replace(/^#\/?/, "").replace(/\.html$/, "").split("#")[0];
  const m = /^(ch\d+)(?:-([a-z]+))?$/.exec(s);
  if (m) return { page: m[1], tab: (TAB_KEYS as readonly string[]).includes(m[2] ?? "") ? (m[2] as TabKey) : "avant" };
  return { page: !s || s === "index" ? "accueil" : s, tab: null };
}

export const routeId = (r: Route) => (r.tab ? `${r.page}-${r.tab}` : r.page);

/** Adresse d'une page du module : routeHref("ch3-cours") → « ch3-cours.html » ; une ancre peut suivre (« ch3-sources#ref-x »). */
export function routeHref(to: string): string {
  const [id, anchor] = to.replace(/^#/, "").split("#");
  const r = parseRoute(id);
  const name = routeId(r);
  const file = name === "accueil" ? "index.html" : `${name}.html`;
  return anchor ? `${file}#${anchor}` : file;
}

export const chapterHref = (ch: string, tab: TabKey = "avant") => routeHref(`${ch}-${tab}`);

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

export function navigate(to: string, target?: string) {
  try {
    if (target) window.sessionStorage.setItem(TARGET_KEY, target);
  } catch {
    /* stockage indisponible : on change seulement de page */
  }
  const href = routeHref(to);
  if (window.location.pathname.endsWith("/" + href.split("#")[0]) && target) window.dispatchEvent(new Event("rc-cible"));
  else window.location.assign(href);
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
