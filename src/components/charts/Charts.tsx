import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cx, pct } from "../../lib/text";
import { Icon } from "../ui/Icon";

/* Graphiques simples, en HTML, à une seule échelle. « Avant » en laiton, « après » en pétrole (styles/media.css) ;
   chaque couleur est doublée d'un mot : légende, nom de ligne, tableau des données. */

const NN = " ";
const label = (v: number) => `${pct(v)}${NN}%`;
/* Largeur d'une barre : vide à 0 %, et un score très bas reste visible. */
const barre = (v: number) => (pct(v) ? `${Math.max(1.5, pct(v))}%` : "0");

function Legend({ items }: { items: { name: string; cls: string }[] }) {
  return (
    <p className="chart__legend">
      {items.map((it) => (
        <span key={it.name}>
          <i className={`chart__swatch ${it.cls}`} aria-hidden="true" />
          {it.name}
        </span>
      ))}
    </p>
  );
}

function DataToggle({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="chart__data">
      <button type="button" className="linkbtn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Icon name={open ? "up" : "chevronDown"} />
        {open ? "Masquer le tableau" : "Voir les données en tableau"}
      </button>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  );
}

/** Avant / après sur les mêmes questions. */
export function BeforeAfter({ before, after, beforeLabel = "Avant le cours", afterLabel = "Après le cours" }: { before: number; after: number; beforeLabel?: string; afterLabel?: string }) {
  const rows = [
    { name: beforeLabel, v: before, cls: "is-before" },
    { name: afterLabel, v: after, cls: "is-after" }
  ];
  return (
    <figure className="chart chart--ba" aria-label={`${beforeLabel} : ${label(before)} ; ${afterLabel} : ${label(after)}`}>
      {rows.map((r) => (
        <div key={r.name} className="ba__row">
          <span className="ba__name">{r.name}</span>
          <span className="ba__track">
            <span className={`ba__bar ${r.cls}`} style={{ width: barre(r.v) }} />
          </span>
          <b className="ba__val">{label(r.v)}</b>
        </div>
      ))}
    </figure>
  );
}

export interface DumbbellRow {
  key: string;
  label: ReactNode;
  plain: string;
  before: number | null;
  after: number | null;
}

/** Une ligne par élément : point « avant », point « après », écart en points. */
export function Dumbbell({ rows, beforeName, afterName, min = 0, max = 1, unit = "%" }: { rows: DumbbellRow[]; beforeName: string; afterName: string; min?: number; max?: number; unit?: "%" | "" }) {
  const pos = (v: number) => `${2.5 + ((v - min) / (max - min)) * 95}%`;
  const ticks = unit === "%" ? [0, 0.5, 1] : Array.from({ length: max - min + 1 }, (_, k) => min + k);
  const fmt = (v: number | null) => (v == null ? "pas encore fait" : unit === "%" ? label(v) : String(v));
  return (
    <figure className="chart chart--db">
      <Legend items={[{ name: beforeName, cls: "is-before" }, { name: afterName, cls: "is-after" }]} />
      <div className="db__grid">
        <span className="db__spacer" />
        <span className="db__axis" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ left: pos(t) }}>
              {unit === "%" ? `${Math.round(t * 100)}${NN}%` : t}
            </span>
          ))}
        </span>
        <span className="db__spacer" />
        {rows.map((r, i) => {
          const gain = r.before != null && r.after != null ? r.after - r.before : null;
          const lo = r.before != null && r.after != null ? Math.min(r.before, r.after) : null;
          const hi = r.before != null && r.after != null ? Math.max(r.before, r.after) : null;
          return (
            <div key={r.key} className="db__row" style={{ "--i": i } as CSSProperties}>
              <span className="db__label">{r.label}</span>
              <span className="db__plot" role="img" aria-label={`${r.plain} : ${beforeName} ${fmt(r.before)}, ${afterName} ${fmt(r.after)}`}>
                {ticks.map((t) => (
                  <span key={t} className="db__tick" style={{ left: pos(t) }} />
                ))}
                {lo != null && hi != null && <span className={cx("db__link", gain != null && gain < 0 && "is-down")} style={{ left: pos(lo), width: `${((hi - lo) / (max - min)) * 95}%` }} />}
                {r.before != null && <span className="db__dot is-before" style={{ left: pos(r.before) }} title={`${beforeName} : ${fmt(r.before)}`} />}
                {r.after != null && <span className="db__dot is-after" style={{ left: pos(r.after) }} title={`${afterName} : ${fmt(r.after)}`} />}
              </span>
              <span className="db__gain">{gain == null ? "" : unit === "%" ? `${gain >= 0 ? "+" : "−"}${Math.abs(pct(gain))}${NN}pts` : `${gain >= 0 ? "+" : "−"}${Math.abs(gain)}`}</span>
            </div>
          );
        })}
      </div>
      <DataToggle>
        <table className="data">
          <thead>
            <tr>
              <th scope="col">Élément</th>
              <th scope="col">{beforeName}</th>
              <th scope="col">{afterName}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td>{r.plain}</td>
                <td>{fmt(r.before)}</td>
                <td>{fmt(r.after)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataToggle>
    </figure>
  );
}

/** Barres horizontales avec un seuil (par exemple 70 % pour valider). */
export function ThresholdBars({ rows, threshold }: { rows: { key: string; label: string; value: number }[]; threshold: number }) {
  return (
    <figure className="chart chart--tb">
      <p className="chart__legend">
        <span>
          <i className="chart__swatch is-after" aria-hidden="true" />
          Score obtenu
        </span>
        <span>
          <i className="chart__rule" aria-hidden="true" />
          Seuil de validation : {label(threshold)}
        </span>
      </p>
      {rows.map((r) => {
        const ok = r.value >= threshold;
        return (
          <div key={r.key} className="tb__row">
            <span className="tb__label">{r.label}</span>
            <span className="tb__track" style={{ ["--th" as string]: `${pct(threshold)}%` }}>
              <span className="tb__bar" style={{ width: barre(r.value) }} />
            </span>
            <span className={`tb__val ${ok ? "is-ok" : "is-low"}`}>
              <Icon name={ok ? "check" : "alert"} label={ok ? "Au-dessus du seuil" : "En dessous du seuil"} />
              {label(r.value)}
            </span>
          </div>
        );
      })}
    </figure>
  );
}
