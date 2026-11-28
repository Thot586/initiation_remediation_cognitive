import { fade, Label, r2 } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 6 : réduction linéaire ou proportionnelle (hyperbolique), et ce que chaque palier retire aux récepteurs. */
const K = 25;
const occ = (d: number) => (100 * d) / (d + K);
const N = 10;
const LINEAR = Array.from({ length: N + 1 }, (_, k) => 100 - 10 * k);
const PROP = Array.from({ length: N + 1 }, (_, k) => 100 * Math.pow(0.75, k));
const drop = (doses: number[]) => doses.slice(1).map((d, k) => occ(doses[k]) - occ(d));
const DL = drop(LINEAR);
const DP = drop(PROP);

// cadres
const X0 = 70;
const STEP = 44;
const xs = (k: number) => X0 + k * STEP;
const DOSE: [number, number] = [56, 150]; // y haut, hauteur
const yDose = (d: number) => DOSE[0] + DOSE[1] - (d / 100) * DOSE[1];
const BARS: [number, number] = [246, 110];
const yBar = (v: number) => BARS[0] + BARS[1] - (v / 30) * BARS[1];

function stairs(doses: number[], upto: number) {
  let d = `M${xs(0)} ${r2(yDose(doses[0]))}`;
  for (let k = 1; k <= N; k++) {
    if (k > upto + 1e-6) break;
    d += ` H${xs(k)} V${r2(yDose(doses[k]))}`;
  }
  return d;
}

export const decroissanceHyperbolique: Scene = {
  id: "decroissance-hyperbolique",
  title: "Réduire de la même quantité, ou d’une même proportion",
  desc: "En haut, deux façons de réduire une dose en dix paliers : retirer chaque fois 10 % de la dose de départ (orange), ou un quart de la dose en cours (bleu). En bas, les points d’occupation des récepteurs perdus à chaque palier : avec la même quantité, les pertes grandissent jusqu’à près de 30 points au dernier palier ; avec la même proportion, elles restent entre 5 et 7 points. Avant l’arrêt, la dernière dose peut être minuscule, et le rythme est celui de la personne.",
  w: 560,
  h: 394,
  duration: 34,
  steps: [
    { at: 0, title: "La même quantité", caption: "Première façon de faire : retirer chaque fois la même quantité, ici 10 % de la dose de départ, en dix paliers." },
    { at: 6, title: "Un effet qui s’accélère", caption: "En bas, ce que chaque palier retire aux récepteurs : presque rien au début, près de 30 points au dernier palier. La fin est brutale." },
    { at: 13, title: "La même proportion", caption: "Deuxième façon : retirer chaque fois un quart de la dose en cours. Les marches deviennent de plus en plus petites." },
    { at: 19, title: "Un effet régulier", caption: "Chaque palier retire alors à peu près la même chose aux récepteurs, entre 5 et 7 points : l’organisme a le temps de s’adapter." },
    { at: 25, title: "La dernière marche", caption: "Avant l’arrêt, la dernière dose peut être aussi faible qu’un quarantième d’une dose habituelle : il faut prévoir des formes adaptées." },
    { at: 30, title: "Au rythme de la personne", caption: "Plusieurs mois entre deux paliers pour un antipsychotique, retour au palier précédent si besoin : c’est un principe, pas un calendrier imposé." }
  ],
  Frame({ t }) {
    const s = decroissanceHyperbolique.steps;
    const cur = stepIndex(decroissanceHyperbolique, t);
    const lin = Math.min(N, (t / 5.5) * N);
    const prop = Math.min(N, Math.max(0, ((t - s[2].at) / 5.5) * N));
    const barsL = fade(t, s[1].at, 1.6);
    const barsP = fade(t, s[3].at, 1.6);
    const showP = t >= s[2].at;
    const lastHi = fade(t, s[1].at + 2.2, 0.8) * (cur === 1 ? 1 : 0.5);
    const tail = fade(t, s[4].at, 0.8);
    return (
      <>
        {/* légende */}
        <g>
          <line x1={214} y1={14} x2={236} y2={14} className="fig-stroke fig-before" strokeWidth={4} />
          <Label x={242} y={19} size={13} anchor="start">
            à chaque palier, −10 % de la dose de départ
          </Label>
          <g opacity={showP ? 1 : 0.25}>
            <line x1={214} y1={36} x2={236} y2={36} className="fig-stroke fig-after" strokeWidth={4} />
            <Label x={242} y={41} size={13} anchor="start">
              à chaque palier, −25 % de la dose en cours
            </Label>
          </g>
        </g>
        {/* graphique des doses */}
        <Label x={10} y={30} size={13.5} weight={700} anchor="start">
          dose d’antipsychotique
        </Label>
        <line x1={X0} y1={DOSE[0] + DOSE[1]} x2={xs(N)} y2={DOSE[0] + DOSE[1]} className="fig-line" />
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={X0} y1={yDose(v)} x2={xs(N)} y2={yDose(v)} className="fig-grid" strokeDasharray={v ? "3 4" : undefined} />
            <Label x={X0 - 8} y={yDose(v) + 4} size={12} anchor="end" muted>
              {`${v} %`}
            </Label>
          </g>
        ))}
        <path d={stairs(LINEAR, lin)} className="fig-stroke fig-before" strokeWidth={3.2} />
        {showP && <path d={stairs(PROP, prop)} className="fig-stroke fig-after" strokeWidth={3.2} />}
        <g opacity={tail}>
          <circle cx={xs(N)} cy={r2(yDose(PROP[N]))} r={6} className="fig-dot fig-after" />
          <line x1={xs(N) - 4} y1={r2(yDose(38) + 6)} x2={xs(N)} y2={r2(yDose(PROP[N]) - 8)} className="fig-line" />
          <g className="fig-halo">
            <Label x={xs(N) + 2} y={r2(yDose(38))} size={12.5} weight={700} anchor="end">
              encore 6 % de la dose
            </Label>
          </g>
        </g>

        {/* graphique des pertes d'occupation */}
        <Label x={10} y={BARS[0] - 14} size={13.5} weight={700} anchor="start">
          récepteurs D2 : points d’occupation perdus à chaque palier
        </Label>
        <line x1={X0} y1={BARS[0] + BARS[1]} x2={xs(N)} y2={BARS[0] + BARS[1]} className="fig-line" />
        {[10, 20, 30].map((v) => (
          <g key={v}>
            <line x1={X0} y1={yBar(v)} x2={xs(N)} y2={yBar(v)} className="fig-grid" strokeDasharray="3 4" />
            <Label x={X0 - 8} y={yBar(v) + 4} size={12} anchor="end" muted>
              {String(v)}
            </Label>
          </g>
        ))}
        {DL.map((v, k) => {
          const h = Math.max(0, v * barsL * (lin >= k + 1 ? 1 : 0));
          const bx = xs(k + 1) - 17;
          return <rect key={`l${k}`} x={r2(bx)} y={r2(yBar(h))} width={14} height={r2(yBar(0) - yBar(h))} rx={2} className="fig-fill fig-before" strokeWidth={1.6} />;
        })}
        {DP.map((v, k) => {
          const h = Math.max(0, v * barsP * (prop >= k + 1 ? 1 : 0));
          const bx = xs(k + 1) - 1;
          return <rect key={`p${k}`} x={r2(bx)} y={r2(yBar(h))} width={14} height={r2(yBar(0) - yBar(h))} rx={2} className="fig-fill fig-after" strokeWidth={1.6} />;
        })}
        {Array.from({ length: N }, (_, k) => (
          <Label key={k} x={xs(k + 1) - 3} y={BARS[0] + BARS[1] + 16} size={11.5} muted>
            {String(k + 1)}
          </Label>
        ))}
        <Label x={xs(N / 2)} y={BARS[0] + BARS[1] + 30} size={12.5} muted>
          paliers
        </Label>
        <g opacity={lastHi} className="fig-halo">
          <Label x={xs(N) - 24} y={yBar(DL[N - 1]) + 4} size={13} weight={700} anchor="end">
            {`−${Math.round(DL[N - 1])} points`}
          </Label>
        </g>
      </>
    );
  }
};
