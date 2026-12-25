import { Arrow, Badge, Box, fade, Glyph, Label, prog, boxH } from "../kit";
import { stepIndex, type Scene } from "./types";

/*
 * Chapitre 3 : les six étapes du parcours. Le premier contact a lieu une fois ;
 * les cinq étapes suivantes forment une boucle, relancée à chaque réévaluation.
 */
const C: [number, number] = [280, 258];
const RX = 178;
const RY = 150;
const RING = [
  { title: ["Évaluation"], lines: ["clinique, cognitive,", "fonctionnelle, sociale"] },
  { title: ["Synthèse"], lines: ["l’équipe croise", "ses regards"] },
  { title: ["Restitution"], lines: ["à la personne,", "forces d’abord"] },
  { title: ["Plan de suivi"], lines: ["objectifs choisis", "avec la personne"] },
  { title: ["Réévaluation"], lines: ["en général", "tous les six mois"] }
];
const deg = (i: number, off = 0) => ((-90 + i * 72 + off) * Math.PI) / 180;
const at = (i: number, off = 0): [number, number] => [C[0] + RX * Math.cos(deg(i, off)), C[1] + RY * Math.sin(deg(i, off))];
const FIRST: [number, number] = [96, 44];
const BW = 168;
const BH = 70;
/* Flèches de la boucle, d'un cadre au suivant, par l'extérieur du cercle */
const LOOP: [[number, number], [number, number], number][] = [
  [[at(0)[0] + BW / 2 + 2, at(0)[1] + 4], [at(1)[0] - 4, at(1)[1] - BH / 2 - 4], -18],
  [[at(1)[0] + 10, at(1)[1] + BH / 2 + 4], [at(2)[0] + 30, at(2)[1] - BH / 2 - 4], -20],
  [[at(2)[0] - BW / 2 - 2, at(2)[1] + 6], [at(3)[0] + BW / 2 + 4, at(3)[1] + 6], 0],
  [[at(3)[0] - 30, at(3)[1] - BH / 2 - 4], [at(4)[0] - 10, at(4)[1] + BH / 2 + 4], -20]
];

export const parcours: Scene = {
  id: "parcours",
  title: "Le parcours de réhabilitation, une boucle",
  desc: "Après le premier contact, où l’on recueille la demande de la personne, cinq étapes forment une boucle autour d’elle : l’évaluation, clinique, cognitive, fonctionnelle et sociale ; la synthèse, où l’équipe croise ses regards ; la restitution à la personne, en commençant par ses forces ; le plan de suivi individualisé, aux objectifs choisis avec elle ; la réévaluation, en général tous les six mois, qui relance une nouvelle évaluation.",
  w: 560,
  h: 460,
  duration: 33,
  steps: [
    { at: 0, title: "Premier contact", caption: "On vérifie l’indication et, surtout, la demande : qu’est-ce que la personne attend ?" },
    { at: 5, title: "Évaluation", caption: "Chaque professionnel explore un volet (clinique, neuropsychologique, fonctionnel, social), les capacités autant que les difficultés." },
    { at: 10.5, title: "Synthèse", caption: "Les intervenants croisent leurs regards et formulent des hypothèses, sans décider à la place de la personne." },
    { at: 15.5, title: "Restitution", caption: "Les résultats sont expliqués à la personne, en commençant par ses ressources." },
    { at: 20.5, title: "Plan de suivi", caption: "Avec elle, on choisit les domaines prioritaires, on formule les objectifs avec ses mots et on décide des soins." },
    { at: 26, title: "Réévaluation", caption: "Le plan est revu à échéance convenue, souvent tous les six mois, ou à la demande : la boucle repart avec une nouvelle évaluation." }
  ],
  Frame({ t }) {
    const cur = stepIndex(parcours, t);
    const s = parcours.steps;
    const node = (k: number, x: number, y: number, title: string[], lines: string[]) => {
      const a = fade(t, s[k].at, 0.7);
      const active = k === cur;
      const done = k < cur;
      return (
        <g key={k} opacity={a} transform={`translate(0 ${((1 - a) * 10).toFixed(1)})`}>
          <Box x={x - BW / 2} y={y - BH / 2} w={BW} h={BH} title={title} lines={lines} size={15.5} tone={active ? "red" : done ? "blue" : "plain"} strong={active} />
          <Badge x={x - BW / 2} y={y - BH / 2} n={k + 1} r={12} tone={active ? "red" : done ? "blue" : "ink"} />
        </g>
      );
    };
    return (
      <>
        {/* la personne au centre */}
        <g opacity={0.35 + 0.65 * fade(t, 0, 0.8)}>
          <circle cx={C[0]} cy={C[1]} r={62} className="fig-box fig-red" />
          <Glyph shape="square" x={C[0]} y={C[1] - 30} size={24} tone="red" />
          <Label x={C[0]} y={C[1] + 2} size={17} weight={700}>
            La personne
          </Label>
          <Label x={C[0]} y={C[1] + 22} size={13.5} muted>
            ses demandes,
          </Label>
          <Label x={C[0]} y={C[1] + 39} size={13.5} muted>
            ses priorités
          </Label>
        </g>
        {/* entrée dans la boucle */}
        <Arrow from={[FIRST[0] + 40, FIRST[1] + BH / 2 + 2]} to={[at(0)[0] - BW / 2 - 4, at(0)[1] - 6]} bend={18} progress={prog(t, s[1].at - 0.3, 0.9)} />
        {/* la boucle */}
        {LOOP.map(([from, to, bend], i) => (
          <Arrow key={i} from={from} to={to} bend={bend} progress={prog(t, s[i + 2].at - 0.3, 0.9)} />
        ))}
        <Arrow from={[at(4)[0] + 20, at(4)[1] - BH / 2 - 4]} to={[at(0)[0] - BW / 2 - 4, at(0)[1] + 14]} bend={-22} tone="red" width={2.6} progress={prog(t, s[5].at + 2.4, 1.2)} />
        <Label x={at(4)[0] - 34} y={at(4)[1] - 74} size={14} weight={700} opacity={fade(t, s[5].at + 3.2, 0.6)} lines={["nouveau", "tour"]} />
        {node(0, FIRST[0], FIRST[1], ["Premier contact"], ["ce que la personne", "demande"])}
        {RING.map((n, i) => {
          const [x, y] = at(i);
          return node(i + 1, x, y, n.title, n.lines);
        })}
      </>
    );
  }
};

/* Téléphone : les étapes en colonne, reliées par un fil ; la flèche de droite relance la boucle. */
const NARROW_STEPS = [
  { title: "Premier contact", lines: ["ce que la personne", "demande"] },
  { title: "Évaluation", lines: ["clinique, cognitive,", "fonctionnelle, sociale"] },
  { title: "Synthèse", lines: ["l’équipe croise", "ses regards"] },
  { title: "Restitution", lines: ["à la personne,", "forces d’abord"] },
  { title: "Plan de suivi", lines: ["objectifs choisis", "avec la personne"] },
  { title: "Réévaluation", lines: ["en général tous", "les six mois"] }
];
function NarrowFrame({ t }: { t: number }) {
  const cur = stepIndex(parcours, t);
  const s = parcours.steps;
  const h = boxH(1, 2);
  const y = (k: number) => boxH(1, 2) + 16 + k * (h + 12);
  return (
    <>
      <g opacity={0.35 + 0.65 * fade(t, 0, 0.8)}>
        <Box x={0} y={0} w={320} h={h} tone="red" title={["La personne au centre"]} lines={["ses demandes,", "ses priorités"]} />
      </g>
      <line x1={14} y1={y(0) + 4} x2={14} y2={y(5) + 4} className="fig-line" strokeWidth={2} opacity={fade(t, s[1].at - 0.3, 0.9)} />
      <Arrow from={[260, y(5) + 40]} to={[260, y(1) + 40]} bend={36} tone="red" width={2.6} progress={prog(t, s[5].at + 2.4, 1.2)} />
      <g className="fig-halo" opacity={fade(t, s[5].at + 3.2, 0.6)}>
        <Label x={280} y={y(3) + 40} weight={700} lines={["nouveau", "tour"]} />
      </g>
      {NARROW_STEPS.map((n, k) => {
        const a = fade(t, s[k].at, 0.7);
        const active = k === cur;
        const done = k < cur;
        return (
          <g key={k} opacity={a} transform={`translate(0 ${((1 - a) * 8).toFixed(1)})`}>
            <Box x={14} y={y(k)} w={226} h={h} title={[n.title]} lines={n.lines} tone={active ? "red" : done ? "blue" : "plain"} strong={active} />
            <Badge x={14} y={y(k)} n={k + 1} r={13} tone={active ? "red" : done ? "blue" : "ink"} />
          </g>
        );
      })}
    </>
  );
}
parcours.narrow = { w: 320, h: 676, Frame: NarrowFrame };
