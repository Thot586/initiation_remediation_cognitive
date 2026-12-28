import { Fragment, type MouseEvent, type ReactNode } from "react";
import { chapters, glossary, refs } from "../../data";
import { useJs } from "../../lib/hooks";
import { pageFile } from "../../lib/router";
import { Rich } from "../ui/Rich";
import { usePopover } from "../ui/Popover";
import { usePageInfo } from "./contexts";
import type { Reference } from "../../types";

export function refLinks(r: Reference) {
  const links: { href: string; label: string }[] = [];
  if (r.url) links.push({ href: r.url, label: r.urlLabel || "Lire en ligne" });
  if (r.doi) links.push({ href: `https://doi.org/${r.doi}`, label: "DOI" });
  if (r.pmid) links.push({ href: `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`, label: "PubMed" });
  return links;
}

/** Notice complète d'une référence, avec ses liens. */
export function RefCard({ id }: { id: string }) {
  const r = refs[id];
  if (!r) return <span>Référence introuvable : {id}</span>;
  return (
    <span className="ref">
      <span className="ref__cite">
        <Rich html={r.cite} />
      </span>
      {r.note && (
        <span className="ref__note">
          <Rich html={r.note} />
        </span>
      )}
      <span className="ref__links">
        {r.type && <span className="ref__type">{r.type}</span>}
        {refLinks(r).map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}
          </a>
        ))}
      </span>
    </span>
  );
}

function GlossCard({ k }: { k: string }) {
  const g = glossary[k];
  return (
    <span className="gloss-card">
      <b>{k}</b>
      <span>{g ? g.x : "Sigle non répertorié."}</span>
      {g?.d && (
        <span className="gloss-card__d">
          <Rich html={g.d} />
        </span>
      )}
    </span>
  );
}

const stop = (e: MouseEvent) => {
  // Un clic dans le titre d'un volet ne doit pas le replier.
  e.preventDefault();
  e.stopPropagation();
};

/**
 * Appel de référence numéroté : la notice s'ouvre dans une bulle. Sans JavaScript, un lien vers la notice :
 * dans les sources du chapitre, ou dans la bibliographie pour les autres pages.
 */
export function Cite({ ids }: { ids: string[] }) {
  const { id: page, citeOrder } = usePageInfo();
  const js = useJs();
  const open = usePopover();
  const num = (id: string) => citeOrder.indexOf(id) + 1;
  const liste = chapters.some((c) => c.id === page) ? `#${page}-ref-` : `${pageFile("biblio")}#ref-`;
  return (
    <sup className="cite">
      {ids.map((id, k) => (
        <Fragment key={id}>
          {k > 0 && ","}
          {js ? (
            <button
              type="button"
              className="cite__btn"
              aria-label={`Référence ${num(id)}`}
              aria-haspopup="dialog"
              onClick={(e: MouseEvent<HTMLButtonElement>) => {
                stop(e);
                open(e.currentTarget, <RefCard id={id} />);
              }}
            >
              {num(id) || "?"}
            </button>
          ) : (
            <a className="cite__btn" href={`${liste}${id}`} aria-label={`Référence ${num(id)}`}>
              {num(id) || "?"}
            </a>
          )}
        </Fragment>
      ))}
    </sup>
  );
}

/** Sigle : un clic montre sa forme développée. Sans JavaScript, du texte simple. */
export function Term({ k, children }: { k: string; children?: ReactNode }) {
  const g = glossary[k];
  const js = useJs();
  const open = usePopover();
  const label = typeof children === "string" ? children : k;
  if (!js) return <>{children ?? k}</>;
  return (
    <button
      type="button"
      className="term"
      aria-label={g ? `${label} : ${g.x}` : undefined}
      aria-haspopup="dialog"
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        stop(e);
        open(e.currentTarget, <GlossCard k={k} />);
      }}
    >
      {children ?? k}
    </button>
  );
}
