// Rendu des pages à l'avance (construction) : chaque route devient un fichier HTML complet.
import { renderToString } from "react-dom/server";
import { App, pageTitle } from "./app/App";
import { pageContent } from "./content";
import { chapterById, chapters } from "./data";
import { parseRoute, routeHref } from "./lib/router";
import { TAB_KEYS } from "./types";

export const routes: string[] = [
  "accueil",
  ...Object.keys(pageContent).filter((p) => p !== "accueil"),
  ...chapters.flatMap((c) => TAB_KEYS.map((t) => `${c.id}-${t}`))
];

const DESCRIPTION =
  "Module d’autoformation : de la réhabilitation psychosociale à la remédiation cognitive, avec quiz, cas cliniques, schémas animés et révisions espacées.";

export function render(id: string) {
  const route = parseRoute(id);
  const ch = chapterById[route.page];
  return {
    file: routeHref(id),
    html: renderToString(<App route={route} />),
    title: pageTitle(route),
    description: ch ? `Chapitre ${ch.n}. ${ch.title} : ${ch.desc}` : DESCRIPTION
  };
}
