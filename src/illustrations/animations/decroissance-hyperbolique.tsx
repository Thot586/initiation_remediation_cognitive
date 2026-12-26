import { fade, net, r2, Txt } from "../kit";
import type { Scene } from "./types";

/* Chapitre 6 : réduction linéaire ou proportionnelle (hyperbolique), et ce que chaque palier retire aux récepteurs. */
const K = 25;
const occ = (d: number) => (100 * d) / (d + K);
const N = 10;
const LINEAR = Array.from({ length: N + 1 }, (_, k) => 100 - 10 * k);
const PROP = Array.from({ length: N + 1 }, (_, k) => 100 * Math.pow(0.75, k));
const drop = (doses: number[]) => doses.slice(1).map((d, k) => occ(doses[k]) - occ(d));
const DL = drop(LINEAR);
const DP = drop(PROP);

/* Les deux mises en page : X0 et STEP pour les paliers, [haut, hauteur] des deux graphiques. */
type Geo = { w: number; X0: number; STEP: number; DOSE: [number, number]; BARS: [number, number]; bw: number; note: number };
const WIDE: Geo = { w: 680, X0: 58, STEP: 60, DOSE: [90, 130], BARS: [268, 110], bw: 18, note: 48 };
const NARROW: Geo = { w: 296, X0: 36, STEP: 24.8, DOSE: [120, 130], BARS: [324, 110], bw: 10, note: 96 };

function geo(g: Geo) {
  const xs = (k: number) => r2(g.X0 + k * g.STEP);
  const yDose = (d: number) => r2(g.DOSE[0] + g.DOSE[1] - (d / 100) * g.DOSE[1]);
  const yBar = (v: number) => r2(g.BARS[0] + g.BARS[1] - (v / 30) * g.BARS[1]);
  const stairs = (doses: number[], upto: number) => {
    let d = `M${xs(0)} ${yDose(doses[0])}`;
    for (let k = 1; k <= N; k++) {
      if (k > upto + 1e-6) break;
      d += ` H${xs(k)} V${yDose(doses[k])}`;
    }
    return d;
  };
  return { xs, yDose, yBar, stairs };
}

function Legend({ narrow, showP }: { narrow: boolean; showP: boolean }) {
  const y = narrow ? 42 : 14;
  const pas = narrow ? 28 : 26;
  return (
    <>
      {narrow && (
        <Txt x={0} y={16} bold anchor="start">
          À chaque palier, on retire :
        </Txt>
      )}
      <line x1={0} y1={y} x2={24} y2={y} className="f-courbe ton-fig3" />
      <Txt x={34} y={y + 6} anchor="start">
        {narrow ? "10 % de la dose de départ" : "à chaque palier, −10 % de la dose de départ"}
      </Txt>
      <g opacity={net(showP ? 1 : 0)}>
        <line x1={0} y1={y + pas} x2={24} y2={y + pas} className="f-courbe ton-fig4" />
        <Txt x={34} y={y + pas + 6} anchor="start">
          {narrow ? "25 % de la dose en cours" : "à chaque palier, −25 % de la dose en cours"}
        </Txt>
      </g>
    </>
  );
}

function Draw({ t, narrow }: { t: number; narrow: boolean }) {
  const g = narrow ? NARROW : WIDE;
  const { xs, yDose, yBar, stairs } = geo(g);
  const { X0, DOSE, BARS, bw } = g;
  const s = decroissanceHyperbolique.steps;
  const lin = Math.min(N, (t / 5.5) * N);
  const prop = Math.min(N, Math.max(0, ((t - s[2].at) / 5.5) * N));
  const barsL = fade(t, s[1].at, 1.6);
  const barsP = fade(t, s[3].at, 1.6);
  const showP = t >= s[2].at;
  const lastHi = fade(t, s[1].at + 2.2, 0.8);
  const tail = fade(t, s[4].at, 0.8);
  const bars = (values: number[], tone: "fig3" | "fig4", grow: number, upto: number, dx: number) =>
    values.map((v, k) => {
      const h = Math.max(0, v * grow * (upto >= k + 1 ? 1 : 0));
      return <rect key={k} x={r2(xs(k + 1) + dx)} y={yBar(h)} width={bw} height={r2(yBar(0) - yBar(h))} rx={2} className={`f-barre ton-${tone}`} />;
    });
  return (
    <>
      <Legend narrow={narrow} showP={showP} />
      {/* les doses */}
      <Txt x={0} y={DOSE[0] - 16} bold anchor="start">
        dose d’antipsychotique
      </Txt>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={X0} y1={yDose(v)} x2={xs(N)} y2={yDose(v)} className={v ? "f-filet" : "f-axe"} />
          <Txt x={X0 - 6} y={yDose(v) + 6} anchor="end" muted>
            {narrow ? String(v) : `${v} %`}
          </Txt>
        </g>
      ))}
      <path d={stairs(LINEAR, N)} className="f-courbe ton-fig3" opacity={0.18} />
      <path d={stairs(LINEAR, lin)} className="f-courbe ton-fig3" />
      {showP && <path d={stairs(PROP, prop)} className="f-courbe ton-fig4" />}
      <g opacity={tail}>
        <circle cx={xs(N)} cy={yDose(PROP[N])} r={6} className="f-point ton-fig4" />
        <line x1={xs(N) - 3} y1={yDose(g.note) + 8} x2={xs(N)} y2={yDose(PROP[N]) - 9} className="f-repere" />
        <g className="f-halo">
          <Txt x={xs(N)} y={yDose(g.note)} bold anchor="end" tone="fig4">
            encore 6 % de la dose
          </Txt>
        </g>
      </g>

      {/* les pertes d'occupation */}
      <Txt x={0} y={BARS[0] - (narrow ? 38 : 16)} bold anchor="start" lines={narrow ? ["récepteurs D2 :", "points perdus par palier"] : ["récepteurs D2 : points d’occupation perdus à chaque palier"]} />
      {[0, 10, 20, 30].map((v) => (
        <g key={v}>
          <line x1={X0} y1={yBar(v)} x2={g.w} y2={yBar(v)} className={v ? "f-filet" : "f-axe"} />
          {v > 0 && (
            <Txt x={X0 - 6} y={yBar(v) + 6} anchor="end" muted>
              {String(v)}
            </Txt>
          )}
        </g>
      ))}
      {bars(DL, "fig3", barsL, lin, -bw - 3)}
      {bars(DP, "fig4", barsP, prop, -1)}
      {Array.from({ length: N }, (_, k) => (
        <Txt key={k} x={xs(k + 1) - 2} y={yBar(0) + 22} muted>
          {String(k + 1)}
        </Txt>
      ))}
      <Txt x={xs(N / 2)} y={yBar(0) + 46} muted>
        paliers
      </Txt>
      <g opacity={lastHi} className="f-halo">
        <Txt x={xs(N) - bw - 8} y={yBar(DL[N - 1]) + 8} bold anchor="end" tone="fig3">
          {`−${Math.round(DL[N - 1])} points`}
        </Txt>
      </g>
    </>
  );
}

export const decroissanceHyperbolique: Scene = {
  id: "decroissance-hyperbolique",
  title: "Réduire de la même quantité, ou d’une même proportion",
  desc: "En haut, deux façons de réduire une dose en dix paliers : retirer chaque fois 10 % de la dose de départ (orange), ou un quart de la dose en cours (bleu). En bas, les points d’occupation des récepteurs perdus à chaque palier : avec la même quantité, les pertes grandissent jusqu’à près de 30 points au dernier palier ; avec la même proportion, elles restent entre 5 et 7 points. Avant l’arrêt, la dernière dose peut être minuscule, et le rythme est celui de la personne.",
  w: 680,
  h: 430,
  duration: 34,
  steps: [
    { at: 0, title: "La même quantité", caption: "Première façon de faire : retirer chaque fois la même quantité, ici 10 % de la dose de départ, en dix paliers." },
    { at: 6, title: "Un effet qui s’accélère", caption: "En bas, ce que chaque palier retire aux récepteurs : presque rien au début, près de 30 points au dernier palier. La fin est brutale." },
    { at: 13, title: "La même proportion", caption: "Deuxième façon : retirer chaque fois un quart de la dose en cours. Les marches deviennent de plus en plus petites." },
    { at: 19, title: "Un effet régulier", caption: "Chaque palier retire alors à peu près la même chose aux récepteurs, entre 5 et 7 points : l’organisme a le temps de s’adapter." },
    { at: 25, title: "La dernière marche", caption: "Avant l’arrêt, la dernière dose peut être aussi faible qu’un quarantième d’une dose habituelle : il faut prévoir des formes adaptées." },
    { at: 30, title: "Au rythme de la personne", caption: "Plusieurs mois entre deux paliers pour un antipsychotique, retour au palier précédent si besoin : c’est un principe, pas un calendrier imposé." }
  ],
  Frame: ({ t }) => <Draw t={t} narrow={false} />,
  narrow: { w: 296, h: 488, Frame: ({ t }) => <Draw t={t} narrow /> }
};
