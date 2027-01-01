import { useContext, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { chapters } from "../../data";
import { cx } from "../../lib/text";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { useCopy } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { NiveauContext, usePageInfo } from "./contexts";

/** Section repliable (élément natif <details> : ouvrable par la recherche, le clavier et l'impression). */
export function Accordion({ id, title, sub, children, open, level }: { id?: string; title: ReactNode; sub?: ReactNode; children?: ReactNode; open?: boolean; level?: number }) {
  const mini = useContext(NiveauContext);
  const Title = level ? (`h${Math.min(6, Math.max(level, mini))}` as "h3") : "span";
  return (
    <details className="acc" id={id} open={open}>
      <summary className="lx-touche lx-touche--petite">
        <span className="acc__head">
          <Title className="acc__title">{title}</Title>
          {sub && <span className="acc__sub">{sub}</span>}
        </span>
      </summary>
      <div className="acc__body">{children}</div>
    </details>
  );
}

export function KeyTakeaways({ children }: { children: ReactNode }) {
  const id = useId();
  const { id: page, takeaways } = usePageInfo();
  const copy = useCopy();
  const ch = chapters.find((c) => c.id === page);
  return (
    <section className="aretenir lx-creux" aria-labelledby={id}>
      <h3 id={id}>À retenir</h3>
      {children}
      {takeaways.length > 0 && (
        <Button
          variant="quiet"
          icon="copy"
          className="needs-js"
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
    <div className="myth lx-creux">
      <p className="myth__claim">
        <b>Idée reçue :</b> {claim}
      </p>
      <div className="myth__answer">
        <b>En réalité :</b>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Callout({ tone = "info", title, children }: { tone?: "info" | "warn" | "ok"; title?: ReactNode; children?: ReactNode }) {
  return (
    <div className={cx("callout lx-creux", tone === "warn" && "lx-creux--garde")}>
      <Icon name={tone === "warn" ? "alert" : tone === "ok" ? "check" : "info"} className="callout__icon" />
      <div>
        {title && <p className="callout__t">{title}</p>}
        <div className="callout__body">{children}</div>
      </div>
    </div>
  );
}

/**
 * « Agrandir » sert-il ? Sous 768 px, toujours (schéma large, à faire défiler). Au-delà, seulement si la fenêtre
 * (bords : 4,5 rem ; schéma : 80 rem au plus) montre le schéma au moins 15 % plus large que la page.
 */
function useAgrandirUtile(frame: RefObject<HTMLDivElement | null>) {
  const [utile, setUtile] = useState(true);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const mesurer = () => {
      if (window.innerWidth < 768) return setUtile(true);
      // Largeur 0 : le schéma est dans un volet fermé, la mesure viendra à l'ouverture.
      const vu = [...el.querySelectorAll("svg.fig-svg")].map((s) => s.getBoundingClientRect().width).find((w) => w > 0);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      if (vu) setUtile(Math.min(window.innerWidth - 4.5 * rem, 80 * rem) >= 1.15 * vu);
    };
    const taille = new ResizeObserver(mesurer);
    taille.observe(el);
    window.addEventListener("resize", mesurer);
    return () => {
      taille.disconnect();
      window.removeEventListener("resize", mesurer);
    };
  }, [frame]);
  return utile;
}

export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  const [zoom, setZoom] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const utile = useAgrandirUtile(frame);
  return (
    <figure className="fig">
      <div className="fig__frame" ref={frame}>
        {children}
      </div>
      {utile && (
        <Button variant="quiet" icon="zoom" className="fig__zoom needs-js" onClick={() => setZoom(true)}>
          Agrandir
        </Button>
      )}
      {caption && <figcaption>{caption}</figcaption>}
      <Modal open={zoom} onClose={() => setZoom(false)} title="Schéma agrandi" className="figzoom">
        {zoom && (
          <div className="figzoom__scroll" role="region" aria-label="Schéma agrandi, à faire défiler" tabIndex={0} data-focus>
            <div className="figzoom__plan">{children}</div>
          </div>
        )}
        {caption && <p className="small">{caption}</p>}
      </Modal>
    </figure>
  );
}

export function TableWrap({ nom, children }: { nom?: string; children: ReactNode }) {
  return (
    <div className="tablewrap" role="region" aria-label={nom ? `Tableau : ${nom}` : "Tableau"} tabIndex={0}>
      {children}
    </div>
  );
}

export function SeeMore({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <details className="more">
      <summary className="lx-touche lx-touche--petite">{label}</summary>
      {children}
    </details>
  );
}

export function SayList({ children }: { children: ReactNode }) {
  return <div className="say">{children}</div>;
}
export function Say({ no, yes }: { no: ReactNode; yes: ReactNode }) {
  return (
    <div className="say__row">
      <p className="say__no">
        <b>Formulation initiale :</b> {no}
      </p>
      <p className="say__yes">
        <b>Autre formulation :</b> {yes}
      </p>
    </div>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="steps">{children}</ol>;
}
export function Step({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <li>
      <span className="steps__t">{title}</span>
      <span className="steps__d">{children}</span>
    </li>
  );
}

function Fictif() {
  return <span className="fictif">cas fictif</span>;
}

export function CaseCard({ title, fictif, children }: { title: ReactNode; fictif?: boolean; children: ReactNode }) {
  return (
    <div className="case lx-creux">
      <p className="case__t">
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
