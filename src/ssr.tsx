// Rendu des pages à l'avance (construction) : chaque route devient un fichier HTML complet.
import { renderToString } from "react-dom/server";
import { App, pageTitle } from "./app/App";
import { chapterContent, pageContent } from "./content";
import { chapterById, chapters } from "./data";
import { pageFile, parseRoute } from "./lib/router";

export const routes: string[] = ["accueil", ...Object.keys(pageContent).filter((p) => p !== "accueil"), "madagascar", ...chapters.map((c) => c.id)];

/** Titres des chapitres, pour les pages qui redirigent les anciennes adresses. */
export const chapitres = chapters.map((c) => ({ id: c.id, n: c.n, nom: chapterContent[c.id].plan.nom }));

const DESCRIPTION =
  "Cours de remédiation cognitive : la réhabilitation psychosociale, puis la remédiation, avec quiz, cas cliniques, schémas animés et révisions espacées.";

export function render(id: string) {
  const route = parseRoute(id);
  const ch = chapterById[route.page];
  return {
    file: pageFile(route.page),
    html: renderToString(<App route={route} />),
    title: pageTitle(route),
    description: ch ? `Chapitre ${ch.n}. ${chapterContent[ch.id].plan.question} ${chapterContent[ch.id].plan.accroche}` : DESCRIPTION
  };
}
