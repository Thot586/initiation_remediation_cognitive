import { useEffect, useId, type ReactNode } from "react";
import type { Adaptation } from "../../content/types";
import { useFilterMatch, useFilters } from "./contexts";
import { Versions } from "./Versions";

/** Boutons de filtre (un seul choix actif). */
export function FilterChips({ group, label, options, initial }: { group: string; label: string; options: string[][]; initial?: string }) {
  const { values, set } = useFilters();
  const current = values[group] ?? initial ?? options[0][0];
  useEffect(() => {
    if (initial && values[group] == null) set(group, initial);
  }, [group, initial, values, set]);
  return (
    <div className="filtres needs-js" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" className="lx-touche lx-touche--petite" aria-pressed={current === v} onClick={() => set(group, v)}>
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
      <div className="timeline__body">{children}</div>
    </li>
  );
}

export function ToolGrid({ children }: { children: ReactNode }) {
  return <div className="toolgrid">{children}</div>;
}

/** Famille d'outils : elle disparaît quand le filtre n'en garde aucun. */
export function ToolFamily({ group, tags, title, sub, children }: { group: string; tags: string; title: ReactNode; sub?: ReactNode; children: ReactNode }) {
  const visible = useFilterMatch(group, tags);
  const id = useId();
  return (
    <section className="toolfam" aria-labelledby={id} hidden={!visible}>
      <h3 id={id}>{title}</h3>
      {sub && <p className="toolfam__sub">{sub}</p>}
      <div className="toolfam__liste">{children}</div>
    </section>
  );
}

/** Fiche d'un outil : son nom, ce à quoi il sert en une phrase, et le détail sous « En savoir plus ». */
export function ToolCard({
  id,
  group,
  tags,
  name,
  need,
  adaptations = [],
  children
}: {
  id?: string;
  group: string;
  tags: string;
  name: ReactNode;
  need?: ReactNode;
  adaptations?: Adaptation[];
  children: ReactNode;
}) {
  const visible = useFilterMatch(group, tags);
  const nom = useId();
  const plus = useId();
  return (
    <article className="fiche tool lx-carte" id={id} data-ouvre hidden={!visible}>
      <h4 id={nom}>{name}</h4>
      {need && <p className="fiche__resume">{need}</p>}
      <details>
        <summary className="lx-touche lx-touche--petite" id={plus} aria-labelledby={`${plus} ${nom}`}>
          En savoir plus<span className="visually-hidden"> :</span>
        </summary>
        <div className="fiche__corps">
          <Versions adaptations={adaptations}>{children}</Versions>
        </div>
      </details>
    </article>
  );
}
