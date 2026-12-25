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

// cadres : version large et version étroite (téléphone)
type Geo = { X0: number; STEP: number; DOSE: [number, number]; BARS: [number, number]; bw: number; tick: number };
const WIDE: Geo = { X0: 70, STEP: 44, DOSE: [56, 150], BARS: [246, 110], bw: 14, tick: 12.5 };
const NARROW: Geo = { X0: 40, STEP: 27, DOSE: [128, 130], BARS: [330, 110], bw: 10.5, tick: 13 };

function geo(g: Geo) {
  const xs = (k: number) => g.X0 + k * g.STEP;
  const yDose = (d: number) => g.DOSE[0] + g.DOSE[1] - (d / 100) * g.DOSE[1];
  const yBar = (v: number) => g.BARS[0] + g.BARS[1] - (v / 30) * g.BARS[1];
  const stairs = (doses: number[], upto: number) => {
    let d = `M${xs(0)} ${r2(yDose(doses[0]))}`;
    for (let k = 1; k <= N; k++) {
      if (k > upto + 1e-6) break;
      d += ` H${xs(k)} V${r2(yDose(doses[k]))}`;
    }
    return d;
  };
  return { xs, yDose, yBar, stairs };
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
    return <Draw t={t} narrow={false} />;
  }
};

decroissanceHyperbolique.narrow = { w: 320, h: 492, Frame: ({ t }) => <Draw t={t} narrow /> };

function Draw({ t, narrow }: { t: number; narrow: boolean }) {
  const g = narrow ? NARROW : WIDE;
  const { xs, yDose, yBar, stairs } = geo(g);
  const { X0, DOSE, BARS, bw } = g;
  const s = decroissanceHyperbolique.steps;
  const cur = stepIndex(decroissanceHyperbolique, t);
  const lin = Math.min(N, (t / 5.5) * N);
  const prop = Math.min(N, Math.max(0, ((t - s[2].at) / 5.5) * N));
  const barsL = fade(t, s[1].at, 1.6);
  const barsP = fade(t, s[3].at, 1.6);
  const showP = t >= s[2].at;
  const lastHi = fade(t, s[1].at + 2.2, 0.8) * (cur === 1 ? 1 : 0.5);
  const tail = fade(t, s[4].at, 0.8);
  const lx = narrow ? 0 : 214;
  const ly = narrow ? 42 : 14;
  const pas = narrow ? 30 : 22;
  return (
    <>
      {/* légende */}
      {narrow && (
        <Label x={0} y={16} size={13} weight={700} anchor="start">
          À chaque palier, on retire :
        </Label>
      )}
      <line x1={lx} y1={ly} x2={lx + 22} y2={ly} className="fig-stroke fig-before" strokeWidth={4} />
      <Label x={lx + 28} y={ly + 5} size={13} anchor="start">
        {narrow ? "10 % de la dose de départ" : "à chaque palier, −10 % de la dose de départ"}
      </Label>
      <g opacity={showP ? 1 : 0.25}>
        <line x1={lx} y1={ly + pas} x2={lx + 22} y2={ly + pas} className="fig-stroke fig-after" strokeWidth={4} />
        <Label x={lx + 28} y={ly + pas + 5} size={13} anchor="start">
          {narrow ? "25 % de la dose en cours" : "à chaque palier, −25 % de la dose en cours"}
        </Label>
      </g>
      {/* graphique des doses */}
      <Label x={narrow ? 0 : 10} y={narrow ? DOSE[0] - 16 : 30} size={13.5} weight={700} anchor="start">
        dose d’antipsychotique
      </Label>
      <line x1={X0} y1={DOSE[0] + DOSE[1]} x2={xs(N)} y2={DOSE[0] + DOSE[1]} className="fig-line" />
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={X0} y1={yDose(v)} x2={xs(N)} y2={yDose(v)} className="fig-grid" strokeDasharray={v ? "3 4" : undefined} />
          <Label x={X0 - 6} y={yDose(v) + 4} size={g.tick} anchor="end" muted>
            {narrow ? String(v) : `${v} %`}
          </Label>
        </g>
      ))}
      <path d={stairs(LINEAR, lin)} className="fig-stroke fig-before" strokeWidth={3.2} />
      {showP && <path d={stairs(PROP, prop)} className="fig-stroke fig-after" strokeWidth={3.2} />}
      <g opacity={tail}>
        <circle cx={xs(N)} cy={r2(yDose(PROP[N]))} r={6} className="fig-dot fig-after" />
        <line x1={xs(N) - 4} y1={r2(yDose(narrow ? 80 : 38) + 6)} x2={xs(N)} y2={r2(yDose(PROP[N]) - 8)} className="fig-line" />
        <g className="fig-halo">
          <Label x={xs(N) + 2} y={r2(yDose(narrow ? 80 : 38))} size={13} weight={700} anchor="end">
            encore 6 % de la dose
          </Label>
        </g>
      </g>

      {/* graphique des pertes d'occupation */}
      <Label x={narrow ? 0 : 10} y={BARS[0] - (narrow ? 40 : 14)} size={13.5} weight={700} anchor="start" lines={narrow ? ["récepteurs D2 :", "points perdus par palier"] : ["récepteurs D2 : points d’occupation perdus à chaque palier"]} />
      <line x1={X0} y1={BARS[0] + BARS[1]} x2={xs(N)} y2={BARS[0] + BARS[1]} className="fig-line" />
      {[10, 20, 30].map((v) => (
        <g key={v}>
          <line x1={X0} y1={yBar(v)} x2={xs(N)} y2={yBar(v)} className="fig-grid" strokeDasharray="3 4" />
          <Label x={X0 - 6} y={yBar(v) + 4} size={g.tick} anchor="end" muted>
            {String(v)}
          </Label>
        </g>
      ))}
      {DL.map((v, k) => {
        const h = Math.max(0, v * barsL * (lin >= k + 1 ? 1 : 0));
        const bx = xs(k + 1) - bw - 3;
        return <rect key={`l${k}`} x={r2(bx)} y={r2(yBar(h))} width={bw} height={r2(yBar(0) - yBar(h))} rx={2} className="fig-fill fig-before" strokeWidth={1.6} />;
      })}
      {DP.map((v, k) => {
        const h = Math.max(0, v * barsP * (prop >= k + 1 ? 1 : 0));
        const bx = xs(k + 1) - 1;
        return <rect key={`p${k}`} x={r2(bx)} y={r2(yBar(h))} width={bw} height={r2(yBar(0) - yBar(h))} rx={2} className="fig-fill fig-after" strokeWidth={1.6} />;
      })}
      {Array.from({ length: N }, (_, k) => (
        <Label key={k} x={xs(k + 1) - 3} y={BARS[0] + BARS[1] + (narrow ? 20 : 16)} size={g.tick} muted>
          {String(k + 1)}
        </Label>
      ))}
      <Label x={xs(N / 2)} y={BARS[0] + BARS[1] + (narrow ? 42 : 32)} size={13} muted>
        paliers
      </Label>
      <g opacity={lastHi} className="fig-halo">
        <Label x={xs(N) - (narrow ? 16 : 24)} y={yBar(DL[N - 1]) + 4} size={13} weight={700} anchor="end">
          {`−${Math.round(DL[N - 1])} points`}
        </Label>
      </g>
    </>
  );
}
