import { useId, useState, type ChangeEvent } from "react";
import { bellPath, normalCdf } from "../../../lib/stats";
import { frNumber } from "../../../lib/text";

const NN = " ";

/** Convertisseur : score z vers percentile, note standard, indice composite et note T. */
export function ScoreConverter() {
  const [z, setZ] = useState(-1.65);
  const id = useId();
  const X = (v: number) => 300 + v * 90;
  const Y = (h: number) => 130 - 115 * h;
  const curve = bellPath({ from: -3.3, to: 3.3, x: X, y: Y });
  const area = bellPath({ from: -3.3, to: z, x: X, y: Y, closed: true });
  const p = normalCdf(z) * 100;
  const msg =
    z <= -1.65
      ? "Score inférieur au seuil habituel (z ≤ −1,65, soit environ le 5e percentile) : performance significativement plus faible que la population de référence, à interpréter avec l’anamnèse et l’observation."
      : z < -1
        ? "Zone de fragilité : en dessous de la moyenne sans franchir le seuil pathologique. L’intervalle de confiance et les observations qualitatives sont décisifs."
        : z < 1
          ? "Performance dans la norme."
          : "Performance supérieure à la moyenne : une ressource sur laquelle s’appuyer.";
  return (
    <div className="widget-body">
      <h3>Convertisseur de scores</h3>
      <p className="small">Déplacez le curseur (score z) pour voir les équivalences utilisées dans les comptes rendus.</p>
      <div className="field field--range">
        <label htmlFor={id}>
          Score z : <b>{frNumber(z)}</b>
        </label>
        <input id={id} type="range" min={-3} max={3} step={0.05} value={z} onChange={(e: ChangeEvent<HTMLInputElement>) => setZ(+e.target.value)} />
      </div>
      <div className="plot-cadre">
        <svg className="plot" viewBox="0 -14 600 192" role="img" aria-label={`Courbe de Gauss : score z ${frNumber(z)}, percentile ${Math.round(p)}`}>
          <rect className="plot__zone" x={X(-3.3)} y="10" width={X(-1.65) - X(-3.3)} height="120" />
          <path className="plot__area" d={area} />
          <path className="plot__curve" d={curve} />
          <line className="plot__mean" x1="300" x2="300" y1="20" y2="130" />
          <line className="plot__cursor" x1={X(z)} x2={X(z)} y1="10" y2="130" />
          <text x="300" y="170" textAnchor="middle" className="plot__label">
            moyenne
          </text>
          <text x={X(-2.5)} y="24" textAnchor="middle" className="plot__label">
            seuil
          </text>
        </svg>
      </div>
      <dl className="out" aria-live="polite">
        <div>
          <dt>Percentile</dt>
          <dd>{p < 1 ? "< 1" : p > 99 ? "> 99" : Math.round(p)}</dd>
        </div>
        <div>
          <dt>Note standard (m 10, σ 3)</dt>
          <dd>{Math.round(10 + 3 * z)}</dd>
        </div>
        <div>
          <dt>Indice composite (m 100, σ 15)</dt>
          <dd>{Math.round(100 + 15 * z)}</dd>
        </div>
        <div>
          <dt>Note T (m 50, σ 10)</dt>
          <dd>{Math.round(50 + 10 * z)}</dd>
        </div>
      </dl>
      <p className="small">{msg}</p>
    </div>
  );
}

const EXAMPLES: [number, string][] = [
  [0.22, "Fonctionnement (Vita, 2021)"],
  [0.29, "Cognition (Vita, 2021)"],
  [0.42, "Fonctionnement (Wykes, 2011)"],
  [0.45, "Cognition (Wykes, 2011)"],
  [0.71, "Émotions (Kurtz, 2012)"]
];

/** Visualiseur de taille d'effet : deux distributions décalées de d. */
export function EffectSize() {
  const [d, setD] = useState(0.29);
  const id = useId();
  const X = (v: number) => 300 + v * 75;
  const Y = (h: number) => 145 - 120 * h;
  const control = bellPath({ from: -4, to: 4.6, mean: -d / 2, x: X, y: Y, closed: true });
  const treated = bellPath({ from: -4, to: 4.6, mean: d / 2, x: X, y: Y, closed: true });
  const ps = Math.round(normalCdf(d / Math.SQRT2) * 100);
  const u3 = Math.round(normalCdf(d) * 100);
  const reading = d < 0.2 ? "Négligeable" : d < 0.5 ? "Petit" : d < 0.8 ? "Moyen" : "Grand";
  return (
    <div className="widget-body">
      <h3>Que signifie une taille d’effet ?</h3>
      <p className="small">Choisissez un résultat de méta-analyse ou déplacez le curseur.</p>
      <div className="chips" role="group" aria-label="Exemples tirés des méta-analyses">
        {EXAMPLES.map(([v, l]) => (
          <button key={v} type="button" className="chip chip--small" aria-pressed={Math.abs(d - v) < 1e-9} onClick={() => setD(v)}>
            {l} : d = {frNumber(v)}
          </button>
        ))}
      </div>
      <div className="field field--range">
        <label htmlFor={id}>
          d de Cohen : <b>{frNumber(d)}</b>
        </label>
        <input id={id} type="range" min={0} max={1.2} step={0.01} value={d} onChange={(e: ChangeEvent<HTMLInputElement>) => setD(+e.target.value)} />
      </div>
      <p className="chart__legend">
        <span>
          <i className="chart__swatch is-before" aria-hidden="true" />
          Groupe témoin
        </span>
        <span>
          <i className="chart__swatch is-after" aria-hidden="true" />
          Groupe avec remédiation
        </span>
      </p>
      <svg className="plot" viewBox="0 0 600 160" role="img" aria-label={`Deux distributions décalées de d = ${frNumber(d)}`}>
        <path className="plot__dist is-before" d={control} />
        <path className="plot__dist is-after" d={treated} />
        <line className="plot__axis" x1="0" x2="600" y1="145" y2="145" />
      </svg>
      <dl className="out" aria-live="polite">
        <div>
          <dt>Probabilité de supériorité</dt>
          <dd>
            {ps}
            {NN}%
          </dd>
        </div>
        <div>
          <dt>Participants traités au-dessus de la moyenne des témoins</dt>
          <dd>
            {u3}
            {NN}%
          </dd>
        </div>
        <div>
          <dt>Lecture conventionnelle</dt>
          <dd className="out__word">{reading}</dd>
        </div>
      </dl>
      <p className="small">
        Probabilité de supériorité : chance qu’une personne tirée au hasard dans le groupe traité ait un meilleur score qu’une personne tirée au hasard dans le
        groupe témoin (50{NN}% = aucun effet). Les seuils 0,2, 0,5 et 0,8 (Cohen) sont des repères, pas des verdicts cliniques.
      </p>
    </div>
  );
}
