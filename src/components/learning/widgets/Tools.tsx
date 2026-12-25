import { useId, useMemo, useState, type ChangeEvent } from "react";
import { dice, ERFCS_DOMAINS, erfcsCase, programs } from "../../../data";
import { cx } from "../../../lib/text";
import { Accordion, Callout } from "../../content/blocks";
import { Button, ButtonRow } from "../../ui/Button";
import { Icon } from "../../ui/Icon";
import { Rich } from "../../ui/Rich";

/* ---------------------------------------------------------------- le jeu du dé */
export function DiceGame() {
  const [draw, setDraw] = useState<{ s: number; k: number; roll: number } | null>(null);
  const [shown, setShown] = useState(false);
  const [note, setNote] = useState("");
  const id = useId();
  const roll = () => {
    setDraw({ s: Math.floor(Math.random() * dice.situations.length), k: Math.floor(Math.random() * dice.troubles.length), roll: Date.now() });
    setShown(false);
    setNote("");
  };
  const s = draw ? dice.situations[draw.s] : null;
  const cell = draw && s ? s.cells[draw.k] : null;
  return (
    <div className="widget-body">
      <h3>Le jeu du dé : situation et difficulté</h3>
      <p className="small">Tirez une situation et une difficulté cognitive. Notez les signes d’appel possibles et un aménagement, puis comparez avec nos propositions.</p>
      <ButtonRow>
        <Button icon="dice" onClick={roll}>
          {draw ? "Relancer les dés" : "Lancer les dés"}
        </Button>
      </ButtonRow>
      {draw && s && cell && (
        <div className="dice-out" key={draw.roll} aria-live="polite">
          <div className="dice-faces" aria-hidden="true">
            <span className="die">{draw.s + 1}</span>
            <span className="die die--alt">{draw.k + 1}</span>
          </div>
          <Callout title={`Situation : ${s.t}`}>
            Difficulté tirée : <b>{dice.troubles[draw.k]}</b>
          </Callout>
          <label htmlFor={id} className="reflect__prompt">
            Vos idées : signes d’appel, aménagement
          </label>
          <textarea id={id} className="lined" rows={3} value={note} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)} />
          <button type="button" className="linkbtn" aria-expanded={shown} onClick={() => setShown(!shown)}>
            <Icon name={shown ? "up" : "chevronDown"} />
            {shown ? "Masquer nos propositions" : "Voir nos propositions"}
          </button>
          {shown && (
            <div className="dice-rev">
              <p>
                <b>Signes d’appel possibles :</b> <Rich html={cell[0]} />
              </p>
              <p>
                <b>Aménagements ou stratégies :</b> <Rich html={cell[1]} />
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- cotation de l'ERF-CS */
interface Row {
  pos: boolean;
  f: number;
  p: number;
}
const totals = (vals: Row[]) =>
  ERFCS_DOMAINS.map((_, d) => {
    const its = erfcsCase.items.map((it, i) => [it, vals[i]] as const).filter(([it]) => it.dom === d);
    return {
      n: its.filter(([, v]) => v.pos).length,
      f: its.reduce((a, [, v]) => a + (v.pos ? v.f : 0), 0),
      p: its.reduce((a, [, v]) => a + (v.pos ? v.p : 0), 0),
      k: its.length
    };
  });

function Totals({ t, title }: { t: ReturnType<typeof totals>; title: string }) {
  return (
    <>
      <h4>{title}</h4>
      <div className="tablewrap" role="region" aria-label={title} tabIndex={0}>
        <table className="data stack">
          <thead>
            <tr>
              <th scope="col">Domaine</th>
              <th scope="col">Réponses positives</th>
              <th scope="col">Fréquence (somme)</th>
              <th scope="col">Pénibilité (somme)</th>
            </tr>
          </thead>
          <tbody>
            {t.map((x, d) => (
              <tr key={d}>
                <td>{ERFCS_DOMAINS[d]}</td>
                <td data-l="Réponses positives">
                  {x.n} / {x.k}
                </td>
                <td data-l="Fréquence (somme)">{x.f}</td>
                <td data-l="Pénibilité (somme)">{x.p}</td>
              </tr>
            ))}
            <tr className="data__total">
              <td>Total</td>
              <td data-l="Réponses positives">{t.reduce((a, x) => a + x.n, 0)} / 14</td>
              <td data-l="Fréquence (somme)">{t.reduce((a, x) => a + x.f, 0)}</td>
              <td data-l="Pénibilité (somme)">{t.reduce((a, x) => a + x.p, 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}

export function ErfcsSimulator() {
  const [rows, setRows] = useState<Row[]>(() => erfcsCase.items.map(() => ({ pos: false, f: 0, p: 0 })));
  const [view, setView] = useState<"none" | "mine" | "model">("none");
  const model = useMemo(() => erfcsCase.items.map((it) => ({ pos: it.ref[0] === 1, f: it.ref[1], p: it.ref[2] })), []);
  const set = (i: number, patch: Partial<Row>) => {
    setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));
    setView("none");
  };
  const agree = rows.filter((r, i) => r.pos === model[i].pos).length;
  const warn = rows.some((r) => !r.pos && (r.f || r.p));
  return (
    <div className="widget-body">
      <h3>
        Cotez l’ERF-CS de M<sup>me</sup> L. (cas fictif)
      </h3>
      <p className="small">
        Pour chaque thème, lisez ce que dit M<sup>me</sup> L. Indiquez si elle décrit une difficulté, puis cotez la fréquence et la pénibilité de 1 à 5, du niveau le plus
        faible au plus fort. Elles ne se cotent que si la réponse est positive. Pour coter une vraie personne, les libellés exacts sont ceux du{" "}
        <a href="https://centre-ressource-rehabilitation.org/sites/centre-ressource-rehabilitation.org/IMG/pdf/erf-cs.pdf" target="_blank" rel="noopener noreferrer">
          document officiel de l’ERF-CS
        </a>
        .
      </p>
      <ol className="erfcs">
        {erfcsCase.items.map((it, i) => {
          const r = rows[i];
          const newDomain = i === 0 || erfcsCase.items[i - 1].dom !== it.dom;
          return (
            <li key={i} className={cx("erfcs__item", r.pos && "is-positive")}>
              {newDomain && <p className="erfcs__dom">{ERFCS_DOMAINS[it.dom]}</p>}
              <p className="erfcs__theme">
                <span className="erfcs__n">{i + 1}</span>
                {it.theme}
              </p>
              <p className="erfcs__said">« {it.said} »</p>
              <div className="erfcs__inputs">
                <label className="switch">
                  <input type="checkbox" checked={r.pos} onChange={() => set(i, { pos: !r.pos })} />
                  <span className="switch__track" aria-hidden="true" />
                  Difficulté présente
                </label>
                <Scale label="Fréquence" item={i + 1} value={r.f} disabled={!r.pos} onChange={(v) => set(i, { f: v })} />
                <Scale label="Pénibilité" item={i + 1} value={r.p} disabled={!r.pos} onChange={(v) => set(i, { p: v })} />
              </div>
            </li>
          );
        })}
      </ol>
      <ButtonRow>
        <Button icon="check" onClick={() => setView("mine")}>
          Calculer mes totaux
        </Button>
        <Button variant="ghost" onClick={() => setView("model")}>
          Comparer avec la cotation de référence
        </Button>
      </ButtonRow>
      <div aria-live="polite">
        {view === "mine" && (
          <>
            <Totals t={totals(rows)} title="Vos totaux" />
            {warn && <p className="small">Attention : une fréquence ou une pénibilité cotée pour un item non positif n’est pas comptée.</p>}
          </>
        )}
        {view === "model" && (
          <>
            <Totals t={totals(model)} title="Cotation de référence" />
            <p>
              Accord avec la référence sur la présence de la difficulté : <b>{agree} / 14</b> items.
            </p>
            <Rich html={erfcsCase.comment} />
          </>
        )}
      </div>
    </div>
  );
}

function Scale({ label, item, value, disabled, onChange }: { label: string; item: number; value: number; disabled: boolean; onChange: (v: number) => void }) {
  const name = useId();
  return (
    <fieldset className="scale" disabled={disabled}>
      <legend>{label}</legend>
      {[1, 2, 3, 4, 5].map((v) => (
        <label key={v} className="scale__opt">
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} aria-label={`${label} ${v}, item ${item}`} />
          <span>{v}</span>
        </label>
      ))}
    </fieldset>
  );
}

/* ---------------------------------------------------------------- aide au choix d'un programme */
const FILTERS: [keyof (typeof programs)[number]["tags"], string, [string, string][]][] = [
  ["cible", "Cible principale", [["neuro", "Neurocognition"], ["cs", "Cognition sociale"], ["biais", "Biais de raisonnement"], ["mixte", "Neurocognition et compétences sociales"]]],
  ["format", "Format", [["ind", "Individuel"], ["grp", "Groupe"]]],
  ["support", "Support", [["pc", "Papier-crayon"], ["info", "Informatisé"]]],
  ["public", "Public", [["psy", "Schizophrénie et troubles apparentés"], ["bip", "Troubles bipolaires"], ["ado", "Enfants et adolescents"], ["di", "Déficience intellectuelle"]]]
];

export function ProgramChooser() {
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const toggle = (k: string, v: string) => {
    const cur = sel[k] ?? [];
    setSel({ ...sel, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  const list = programs.filter((p) => Object.entries(sel).every(([k, vs]) => !vs.length || vs.some((v) => (p.tags[k as keyof typeof p.tags] ?? []).includes(v))));
  return (
    <div className="widget-body">
      <h3>Aide au choix (pédagogique)</h3>
      <p className="small">Sélectionnez des critères : la liste se filtre. Cet outil illustre une démarche de choix ; il ne remplace pas l’analyse clinique de l’équipe.</p>
      {FILTERS.map(([k, label, opts]) => (
        <div key={k} className="filter-row">
          <p className="filter-row__label">{label}</p>
          <div className="chips" role="group" aria-label={label}>
            {opts.map(([v, t]) => (
              <button key={v} type="button" className="chip chip--small" aria-pressed={(sel[k] ?? []).includes(v)} onClick={() => toggle(k, v)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div aria-live="polite">
        {list.length ? (
          <>
            <p className="small">{list.length} programme(s) correspondant(s).</p>
            {list.map((p) => (
              <Accordion key={p.name} title={p.name} sub={p.line}>
                <p>
                  <Rich html={p.desc} />
                </p>
              </Accordion>
            ))}
          </>
        ) : (
          <p>Aucun programme ne combine tous ces critères. Retirez-en un.</p>
        )}
      </div>
    </div>
  );
}
