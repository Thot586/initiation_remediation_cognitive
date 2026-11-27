import { useEffect, type ReactNode } from "react";
import type { Shape } from "../../types";
import { Token } from "../ui/Token";
import { useFilterMatch, useFilters } from "./contexts";

/** Boutons de filtre (un seul choix actif). */
export function FilterChips({ group, label, options, initial }: { group: string; label: string; options: string[][]; initial?: string }) {
  const { values, set } = useFilters();
  const current = values[group] ?? initial ?? options[0][0];
  useEffect(() => {
    if (initial && values[group] == null) set(group, initial);
  }, [group, initial, values, set]);
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" className="chip" aria-pressed={current === v} onClick={() => set(group, v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function Timeline({ children }: { children: ReactNode }) {
  return <ol className="timeline">{children}</ol>;
}

export function TimelineItem({ group, year, tags, children }: { group: string; year: string; tags: string; children: ReactNode }) {
  const visible = useFilterMatch(group, tags);
  return (
    <li className="timeline__item" data-geo={tags} hidden={!visible}>
      <span className="timeline__year">{year}</span>
      <span className="timeline__dot" aria-hidden="true" />
      <div className="timeline__body">{children}</div>
    </li>
  );
}

export function ToolGrid({ children }: { children: ReactNode }) {
  return <div className="toolgrid">{children}</div>;
}

/** Fiche outil repliable : pour quoi faire, pourquoi ça marche, limites… */
export function ToolCard({
  group,
  tags,
  token,
  name,
  need,
  children
}: {
  group: string;
  tags: string;
  token: string;
  name: ReactNode;
  need?: ReactNode;
  children: ReactNode;
}) {
  const visible = useFilterMatch(group, tags);
  const [shape, color] = token.split(" ");
  return (
    <details className="tool" hidden={!visible}>
      <summary>
        <Token shape={shape as Shape} color={color} />
        <span className="tool__name">{name}</span>
        {need && <span className="tool__need">{need}</span>}
      </summary>
      <div className="tool__body">{children}</div>
    </details>
  );
}
