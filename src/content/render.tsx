import { createElement, Fragment, type ComponentType, type ReactNode } from "react";
import {
  Accordion,
  Activity,
  BibliographyHost,
  Callout,
  CaseCard,
  Cite,
  Definitions,
  Duo,
  ExamHost,
  FilterChips,
  Figure,
  GlossaryHost,
  KeyTakeaways,
  Myth,
  Objectives,
  PathMap,
  Pill,
  ProgressHost,
  QuizBlock,
  Reflection,
  ReviewHost,
  Say,
  SayList,
  ScenarioBlock,
  SeeMore,
  SelfAssessment,
  SourcesList,
  Step,
  Steps,
  TableWrap,
  Term,
  Timeline,
  TimelineItem,
  ToolCard,
  ToolFamily,
  ToolGrid,
  Widget
} from "../components/content";
import { Animation } from "../components/media/Animation";
import { FriseLegend, Illustration, PageLink } from "./extras";
import type { MdNode } from "./types";

/** Composants que le contenu Markdown peut appeler (voir markdown/compile.mjs). */
const registry: Record<string, ComponentType<any>> = {
  Accordion,
  Activity,
  Animation,
  BibliographyHost,
  Callout,
  CaseCard,
  Cite,
  Definitions,
  Duo,
  ExamHost,
  FilterChips,
  Figure,
  FriseLegend,
  GlossaryHost,
  Illustration,
  KeyTakeaways,
  Myth,
  Objectives,
  PageLink,
  PathMap,
  Pill,
  ProgressHost,
  QuizBlock,
  Reflection,
  ReviewHost,
  Say,
  SayList,
  ScenarioBlock,
  SeeMore,
  SelfAssessment,
  SourcesList,
  Step,
  Steps,
  TableWrap,
  Term,
  Timeline,
  TimelineItem,
  ToolCard,
  ToolFamily,
  ToolGrid,
  Widget
};

const isContent = (v: unknown): v is { $: MdNode[] } => typeof v === "object" && v !== null && "$" in v;

function renderNode(n: MdNode, key: number): ReactNode {
  if (typeof n === "string") return n;
  if ("t" in n) return createElement(n.t, { key, ...n.a }, ...(n.c ? renderNodes(n.c) : []));
  const Comp = registry[n.k];
  if (!Comp) return createElement("span", { key, className: "md-missing" }, `[${n.k}]`);
  const props: Record<string, unknown> = { key };
  for (const [k, v] of Object.entries(n.p ?? {})) props[k] = isContent(v) ? createElement(Fragment, null, ...renderNodes(v.$)) : v;
  // La carte d'outil peut changer de version : elle reçoit l'arbre de son texte, pas son rendu.
  if (n.k === "ToolCard") return createElement(Comp, { ...props, corps: n.c });
  return createElement(Comp, props, ...(n.c ? renderNodes(n.c) : []));
}

export function renderNodes(nodes: MdNode[] | undefined): ReactNode[] {
  return (nodes ?? []).map(renderNode);
}

/** Affiche un contenu compilé. */
export function MdContent({ nodes }: { nodes: MdNode[] }) {
  return createElement(Fragment, null, ...renderNodes(nodes));
}
