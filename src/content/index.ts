import { createElement, type ComponentType } from "react";
import compiled from "virtual:contenu";
import { chapters } from "../data";
import { MdContent } from "./render";
import type { MdNode, PageContent } from "./types";

/* Le contenu est rédigé en Markdown dans le dossier contenu/ et compilé à la construction. */

const view = (nodes: MdNode[]): ComponentType => () => createElement(MdContent, { nodes });

export const chapterContent = compiled.chapters;
export const { accueil, outils, madagascar } = compiled;

export const pageContent: Record<string, PageContent> = Object.fromEntries(
  Object.values(compiled.pages).map((p) => [p.id, { id: p.id, title: p.title, citeOrder: p.citeOrder, Body: view(p.body) }])
);

/** Titre affiché d'une page (résultats de recherche). */
export const titleOf = (page: string) => {
  const ch = chapters.find((c) => c.id === page);
  return ch ? `Chapitre ${ch.n}. ${ch.short}` : (compiled.pages[page]?.title ?? page);
};

export type { PageContent };
