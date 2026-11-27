import { createElement } from "react";
import compiled from "virtual:contenu";
import { chapters } from "../data";
import { TAB_KEYS, type SearchEntry, type TabKey } from "../types";
import { MdContent } from "./render";
import type { ChapterContent, MdNode, PageContent } from "./types";

/* Le contenu est rédigé en Markdown dans le dossier contenu/ et compilé à la construction. */

const view = (nodes: MdNode[]) => () => createElement(MdContent, { nodes });

export const chapterContent: Record<string, ChapterContent> = Object.fromEntries(
  Object.values(compiled.chapters).map((c) => [
    c.id,
    {
      id: c.id,
      citeOrder: c.citeOrder,
      extraRefs: c.extraRefs,
      takeaways: c.takeaways,
      tabs: Object.fromEntries(TAB_KEYS.map((k) => [k, view(c.tabs[k])])) as Record<TabKey, () => ReturnType<typeof createElement>>
    }
  ])
);

export const pageContent: Record<string, PageContent> = Object.fromEntries(
  Object.values(compiled.pages).map((p) => [p.id, { id: p.id, title: p.title, citeOrder: p.citeOrder, Body: view(p.body) }])
);

const titleOf = (page: string) => {
  const ch = chapters.find((c) => c.id === page);
  return ch ? `Chapitre ${ch.n}. ${ch.title}` : (compiled.pages[page]?.title ?? page);
};

/** Index de la recherche plein texte. */
export const searchIndex: SearchEntry[] = compiled.search.map((e) => ({ ...e, title: titleOf(e.page) }));

export type { ChapterContent, PageContent };
