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
/** Version d'une fiche adaptée à un pays ; seules les adaptations publiées sont compilées. */
export interface Adaptation {
  pays: "madagascar";
  langue: string;
  auteur: string;
  relecteur?: string;
  date: string;
  etat: "brouillon" | "a-relire" | "publiee";
  /** Le texte d'origine a changé depuis que l'adaptation a été écrite. */
  aRevoir: boolean;
  corps: MdNode[];
}
export interface Fiche {
  /** Identifiant de la section du cours ; « @outils » réunit les familles d'outils (chapitre 4). */
  id: string;
  /** Titre court et résumé, écrits dans plan.json (vides pour « @outils »). */
  titre: string;
  resume: string;
  /** Contenu affiché sans volet (sécurité). */
  visible?: boolean;
  /** Titre et sous-titre d'origine de la section, gardés s'ils ajoutent au titre et au résumé. */
  titreLong: MdNode[];
  sousTitre?: string;
  /** Contenu de la section, sans son enveloppe. Chaque carte d'outil (ToolCard) porte p.id, et p.adaptations si adaptée. */
  corps: MdNode[];
  adaptations: Adaptation[];
}
export interface Groupe {
  titre: string;
  fiches: Fiche[];
}
export interface Plan {
  nom: string;
  question: string;
  accroche: string;
  /** Image de la pièce : public/pieces/<piece>.webp */
  piece: string;
  cle: string;
  points: { terme: string; texte: string }[];
  groupes: Groupe[];
}
/** Parties d'un chapitre hors cours : le cours est décrit par plan, essentiel et coursReste. */
export type SideTab = Exclude<TabKey, "cours">;
export interface CompiledChapter {
  id: string;
  citeOrder: string[];
  extraRefs: string[];
  takeaways: string[];
  tabs: Record<SideTab, MdNode[]>;
  plan: Plan;
  /** Contenu du bloc :::essentiel, sans son enveloppe. */
  essentiel: MdNode[];
  /** Ce qui, dans le cours, n'est ni l'essentiel ni une fiche, dans l'ordre. */
  coursReste: MdNode[];
}
export interface Accueil {
  titre: string;
  chapo: string;
  sujets: { id: string; titre: string; intro?: string; groupes: { titre: string; chapitres: string[] }[] }[];
  /** « S'exercer » : tests, cas et calculs ; « vers » est une page ou chapitre#ancre. */
  pratique: { titre: string; groupes: { titre: string; liens: { nom: string; texte: string; duree?: string; vers: string }[] }[] };
  madagascar: { titre: string; texte: string; lien: string };
}
export interface LigneMadagascar {
  id: string;
  nom: string;
  texte: string;
  /** « adapte » est calculé : la fiche a une adaptation publiée. */
  etat: "a-traduire" | "a-adapter" | "adapte";
  droits: string;
  chapitre: string;
  fiche: string;
  /** Identifiants de contenu/outils.json */
  outils: string[];
}
/** Page de Madagascar (contenu/madagascar.json). */
export interface Madagascar {
  titre: string;
  chapo: string;
  etats: Record<LigneMadagascar["etat"], string>;
  groupes: { titre: string; lignes: LigneMadagascar[] }[];
  /** Fiche montrée en 2 versions ; « ligne » désigne une ligne ci-dessus. */
  exemple: { titre: string; ligne: string; note: string; origine: { titre: string; texte: string }; adaptee: { titre: string; attente: string; lien: string } };
  tests: { titre: string; texte: string };
  outils: {
    /** « {n} » tient la place du nombre d'outils. */
    titre: string;
    droits: Record<Outil["droits"], { nom: string; sens: string }>;
    types: Record<string, string>;
  };
}
export interface Outil {
  id: string;
  nom: string;
  sigle?: string;
  type: string;
  chapitre: string;
  /** Identifiant de la fiche ou de la carte d'outil où le cours en parle. */
  fiche: string;
  /** Lien officiel */
  lien?: string;
  droits: "libre" | "a-obtenir" | "accordes" | "non-disponible";
  /** Condition d'usage, présente si libre */
  condition?: string;
  etatMadagascar: "a-traduire" | "a-adapter" | "adapte" | null;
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
  accueil: Accueil;
  outils: Outil[];
  madagascar: Madagascar;
  search: { page: string; tab?: TabKey; ancre?: string; text: string }[];
}

/* ---------------------------------------------------------------- vue utilisée par les pages */
/** Page hors chapitre (positionnement, bilan, ressources…). */
export interface PageContent {
  id: string;
  title: string;
  citeOrder: string[];
  Body: ComponentType;
}
