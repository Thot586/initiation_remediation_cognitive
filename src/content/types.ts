import type { ComponentType } from "react";
import type { TabKey } from "../types";

/* ---------------------------------------------------------------- contenu compilé depuis contenu/*.md */
/** Nœud de l'arbre produit par markdown/compile.mjs : texte, élément HTML (t) ou composant (k). */
export type MdNode = string | MdElement | MdComponent;
export interface MdElement {
  t: string;
  a?: Record<string, string>;
  c?: MdNode[];
}
export interface MdComponent {
  k: string;
  /** Propriétés ; une valeur { $: [...] } est un contenu à afficher. */
  p?: Record<string, unknown>;
  c?: MdNode[];
}
export interface CompiledChapter {
  id: string;
  citeOrder: string[];
  extraRefs: string[];
  takeaways: string[];
  tabs: Record<TabKey, MdNode[]>;
}
export interface CompiledPage {
  id: string;
  title: string;
  citeOrder: string[];
  body: MdNode[];
}
export interface CompiledContent {
  chapters: Record<string, CompiledChapter>;
  pages: Record<string, CompiledPage>;
  search: { page: string; tab?: TabKey; text: string }[];
}

/* ---------------------------------------------------------------- vue utilisée par les pages */
/** Contenu d'un chapitre : un composant par étape, et l'ordre des références citées. */
export interface ChapterContent {
  id: string;
  /** Identifiants des références, dans l'ordre de première citation (numérotation 1, 2, 3…) */
  citeOrder: string[];
  /** Références complémentaires listées dans l'onglet Sources */
  extraRefs: string[];
  /** Points de la fiche « À retenir », pour la copie */
  takeaways: string[];
  tabs: Record<TabKey, ComponentType>;
}

/** Page hors chapitre (positionnement, bilan, ressources…). */
export interface PageContent {
  id: string;
  title: string;
  citeOrder: string[];
  Body: ComponentType;
}
