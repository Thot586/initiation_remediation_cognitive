import { createElement, Fragment, type ReactNode } from "react";
import { typo } from "../../../markdown/typo.mjs";
import { routeHref } from "../../lib/router";

/* Rendu des textes des données (questions, cas, définitions) qui contiennent un peu de HTML.
   Seules quelques balises de mise en forme sont conservées. */
const ALLOWED: Record<string, string> = {
  P: "p",
  B: "b",
  STRONG: "strong",
  I: "i",
  EM: "em",
  SUP: "sup",
  SUB: "sub",
  BR: "br",
  SPAN: "span",
  SMALL: "small",
  UL: "ul",
  OL: "ol",
  LI: "li",
  A: "a"
};
const cache = new Map<string, ReactNode[]>();

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  laquo: "«",
  raquo: "»",
  rsquo: "’",
  lsquo: "‘",
  hellip: "…",
  ndash: "–",
  le: "≤",
  ge: "≥",
  minus: "−",
  times: "×"
};
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e] ?? m)
  );

interface El {
  tag: string;
  attrs: Record<string, string>;
  kids: (El | string)[];
}

/** Analyse le petit sous-ensemble de HTML présent dans les données (fonctionne aussi hors navigateur). */
function parse(html: string): (El | string)[] {
  const root: El = { tag: "", attrs: {}, kids: [] };
  const stack: El[] = [root];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>|([^<]+)|(<)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined || m[6] !== undefined) {
      top.kids.push(decode(m[5] ?? m[6]));
      continue;
    }
    const tag = m[2].toUpperCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i > 0) stack.length = i;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3].matchAll(/([a-zA-Z-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) attrs[a[1].toLowerCase()] = decode(a[3] ?? a[4] ?? a[5] ?? "");
    const el: El = { tag, attrs, kids: [] };
    top.kids.push(el);
    if (!m[4] && tag !== "BR") stack.push(el);
  }
  return root.kids;
}

function walk(node: El | string, key: number): ReactNode {
  if (typeof node === "string") return typo(node);
  const kids = node.kids.map(walk);
  const tag = ALLOWED[node.tag];
  if (!tag) return createElement(Fragment, { key }, ...kids);
  const props: Record<string, unknown> = { key };
  if (node.attrs.class) props.className = node.attrs.class;
  if (tag === "a") {
    const href = node.attrs.href ?? "#";
    props.href = href.startsWith("#") && href.length > 1 ? routeHref(href) : href;
    if (/^https?:/.test(href)) {
      props.target = "_blank";
      props.rel = "noopener noreferrer";
    }
  }
  return tag === "br" ? createElement("br", props) : createElement(tag, props, ...kids);
}

export function richNodes(html: string): ReactNode[] {
  if (!/[<&]/.test(html)) return [typo(html)];
  let nodes = cache.get(html);
  if (!nodes) {
    nodes = parse(html).map(walk);
    cache.set(html, nodes);
  }
  return nodes;
}

export function Rich({ html }: { html: string }) {
  return <>{richNodes(html)}</>;
}
