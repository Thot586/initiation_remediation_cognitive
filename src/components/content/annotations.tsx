import { Fragment, type MouseEvent, type ReactNode } from "react";
import { glossary, refs } from "../../data";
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
export const mainLink = (r: Reference) => refLinks(r)[0]?.href;

/** Notice complète d'une référence, avec ses liens. */
export function RefCard({ id, showNote = true }: { id: string; showNote?: boolean }) {
  const r = refs[id];
  if (!r) return <span>Référence introuvable : {id}</span>;
  return (
    <span className="ref">
      <span className="ref__cite">
        <Rich html={r.cite} />
      </span>
      {showNote && r.note && (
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
  // Un clic dans le titre d'un accordéon ne doit pas le replier.
  e.preventDefault();
  e.stopPropagation();
};

/** Appel de référence numéroté ; `notes` : références affichées aussi en marge sur grand écran. */
export function Cite({ ids, notes }: { ids: string[]; notes?: string[] }) {
  const { citeOrder } = usePageInfo();
  const open = usePopover();
  const num = (id: string) => citeOrder.indexOf(id) + 1;
  return (
    <>
      <sup className="cite">
        {ids.map((id, k) => (
          <Fragment key={id}>
            {k > 0 && ","}
            <button
              type="button"
              className="cite__btn"
              aria-label={`Référence ${num(id)}`}
              onClick={(e: MouseEvent<HTMLButtonElement>) => {
                stop(e);
                open(e.currentTarget, <RefCard id={id} />, e.detail === 0);
              }}
            >
              {num(id) || "?"}
            </button>
          </Fragment>
        ))}
      </sup>
      {notes?.map((id) => {
        const r = refs[id];
        if (!r) return null;
        const href = mainLink(r);
        return (
          <small key={id} className="sidenote" aria-hidden="true">
            <b>{num(id)}.</b> {r.short || r.cite}
            {href && (
              <>
                {" "}
                <a href={href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                  lien
                </a>
              </>
            )}
          </small>
        );
      })}
    </>
  );
}

/** Sigle cliquable ; `note` : forme développée affichée aussi en marge sur grand écran. */
export function Term({ k, note, children }: { k: string; note?: boolean; children?: ReactNode }) {
  const g = glossary[k];
  const open = usePopover();
  const label = typeof children === "string" ? children : k;
  return (
    <>
      <button
        type="button"
        className="term"
        aria-label={g ? `${label} : ${g.x}` : undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          stop(e);
          open(e.currentTarget, <GlossCard k={k} />, e.detail === 0);
        }}
      >
        {children ?? k}
      </button>
      {note && g && (
        <small className="sidenote" aria-hidden="true">
          <b>{k}</b> {g.x}
        </small>
      )}
    </>
  );
}
