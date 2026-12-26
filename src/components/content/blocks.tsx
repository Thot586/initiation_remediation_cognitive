import { useId, useState, type ReactNode } from "react";
import { allQuestions, chapters, refs } from "../../data";
import { cx } from "../../lib/text";
import type { Shape } from "../../types";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { useCopy } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { Token } from "../ui/Token";
import { usePageInfo } from "./contexts";

/** Section repliable (élément natif <details> : ouvrable par la recherche, le clavier et l'impression). */
export function Accordion({ id, title, sub, children, open, level }: { id?: string; title: ReactNode; sub?: ReactNode; children?: ReactNode; open?: boolean; level?: 2 | 3 | 4 }) {
  const Title = level ? (`h${level}` as const) : "span";
  return (
    <details className="acc" id={id} open={open}>
      <summary>
        <span className="acc__head">
          <Title className="acc__title">{title}</Title>
          {sub && <span className="acc__sub">{sub}</span>}
        </span>
        <Icon name="plus" className="acc__icon" />
      </summary>
      <div className="acc__body">{children}</div>
    </details>
  );
}

export function Essentiel({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <section className="essentiel" aria-labelledby={id}>
      <h2 id={id}>L’essentiel</h2>
      {children}
    </section>
  );
}

export function KeyTakeaways({ children }: { children: ReactNode }) {
  const id = useId();
  const { id: page, takeaways } = usePageInfo();
  const copy = useCopy();
  const ch = chapters.find((c) => c.id === page);
  return (
    <section className="aretenir" aria-labelledby={id}>
      <h2 id={id}>À retenir</h2>
      {children}
      {takeaways.length > 0 && (
        <Button
          variant="quiet"
          small
          icon="copy"
          onClick={() =>
            copy(
              [`À retenir${ch ? ` : chapitre ${ch.n}, ${ch.short}` : ""}`, ...takeaways.map((t) => `• ${t}`)].join("\n"),
              "Fiche copiée."
            )
          }
        >
          Copier la fiche
        </Button>
      )}
    </section>
  );
}

export function Objectives({ children }: { children: ReactNode }) {
  return <ol className="objectifs">{children}</ol>;
}

/** Idée reçue suivie de sa réfutation. */
export function Myth({ claim, children }: { claim: ReactNode; children: ReactNode }) {
  return (
    <div className="myth">
      <p className="myth__claim">
        <span className="myth__label">Idée reçue</span>
        {claim}
      </p>
      <div className="myth__answer">
        <span className="myth__label">En réalité</span>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Callout({ tone = "info", title, children }: { tone?: "info" | "warn" | "ok"; title?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`callout callout--${tone}`}>
      <Icon name={tone === "warn" ? "alert" : tone === "ok" ? "check" : "info"} className="callout__icon" />
      <div>
        {title && <p className="callout__t">{title}</p>}
        <div className="callout__body">{children}</div>
      </div>
    </div>
  );
}

export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  const [zoom, setZoom] = useState(false);
  return (
    <figure className="fig">
      <div className="fig__frame">{children}</div>
      <Button variant="quiet" small icon="zoom" className="fig__zoom" onClick={() => setZoom(true)}>
        Agrandir
      </Button>
      {caption && <figcaption>{caption}</figcaption>}
      <Modal open={zoom} onClose={() => setZoom(false)} title="Schéma agrandi" hideTitle className="figzoom">
        {zoom && children}
        {caption && <p className="small">{caption}</p>}
      </Modal>
    </figure>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="tablewrap" role="region" aria-label="Tableau" tabIndex={0}>
      {children}
    </div>
  );
}

export function SeeMore({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="more">
      <div id={id} hidden={!open}>
        {children}
      </div>
      <button type="button" className="linkbtn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Icon name={open ? "up" : "chevronDown"} />
        {open ? "Voir moins" : label}
      </button>
    </div>
  );
}

export function SayList({ children }: { children: ReactNode }) {
  return <div className="say">{children}</div>;
}
export function Say({ no, yes }: { no: ReactNode; yes: ReactNode }) {
  return (
    <div className="say__row">
      <p className="say__no">
        <span className="say__tag">Plutôt que</span>
        {no}
      </p>
      <p className="say__yes">
        <span className="say__tag">Dire</span>
        {yes}
      </p>
    </div>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="steps">{children}</ol>;
}
export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <span className="steps__t">{title}</span>
      <span className="steps__d">{children}</span>
    </li>
  );
}

export function Fictif() {
  return <span className="fictif">cas fictif</span>;
}

export function CaseCard({ title, token, fictif, children }: { title: ReactNode; token?: string; fictif?: boolean; children: ReactNode }) {
  const [shape, color] = (token ?? "circle ink").split(" ");
  return (
    <div className="case">
      <p className="case__t">
        {token && <Token shape={shape as Shape} color={color} />}
        <span>{title}</span>
        {fictif && <Fictif />}
      </p>
      {children}
    </div>
  );
}

export function Duo({ children }: { children: ReactNode }) {
  return <div className="duo">{children}</div>;
}

export function Pill({ level, children }: { level: string; children: ReactNode }) {
  return <span className={cx("pill", `pill--${level}`)}>{children}</span>;
}

export function Definitions({ children }: { children: ReactNode }) {
  return <dl className="defs">{children}</dl>;
}

/** Nombres affichés sur l'accueil, calculés à partir des données. */
export function Count({ what }: { what: "q" | "refs" | "ch" | string }) {
  const n = what === "q" ? allQuestions.length : what === "refs" ? Object.keys(refs).length : chapters.length;
  return <>{n}</>;
}
