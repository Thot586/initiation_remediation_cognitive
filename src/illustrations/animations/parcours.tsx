import { Arrow, Badge, Box, fade, Glyph, Label, prog } from "../kit";
import { stepIndex, type Scene } from "./types";

/*
 * Chapitre 3 : les six étapes du parcours. Le premier contact a lieu une fois ;
 * les cinq étapes suivantes forment une boucle, relancée à chaque réévaluation.
 */
const C: [number, number] = [280, 252];
const R = 150;
const RING = [
  { title: ["Évaluation"], lines: ["quatre volets"] },
  { title: ["Synthèse"], lines: ["regards croisés"] },
  { title: ["Restitution"], lines: ["ressources d’abord"] },
  { title: ["Plan (PSI)"], lines: ["avec la personne"] },
  { title: ["Réévaluation"], lines: ["souvent à six mois"] }
];
const deg = (i: number, off = 0) => ((-90 + i * 72 + off) * Math.PI) / 180;
const at = (i: number, off = 0): [number, number] => [C[0] + R * Math.cos(deg(i, off)), C[1] + R * Math.sin(deg(i, off))];
const FIRST: [number, number] = [96, 50];

export const parcours: Scene = {
  id: "parcours",
  title: "Le parcours de réhabilitation, une boucle",
  desc: "Après le premier contact, cinq étapes forment une boucle autour de la personne : évaluation, synthèse, restitution, plan de suivi individualisé, réévaluation, qui relance une nouvelle évaluation.",
  w: 560,
  h: 446,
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
      return (
        <g key={k} opacity={a} transform={`translate(0 ${((1 - a) * 10).toFixed(1)})`}>
          <Box x={x - 76} y={y - 28} w={152} h={56} title={title} lines={lines} size={16} tone={active ? "red" : "plain"} strong={active} />
          <Badge x={x - 76} y={y - 28} n={k + 1} r={12} tone={active ? "red" : "ink"} />
        </g>
      );
    };
    return (
      <>
        {/* la personne au centre */}
        <g opacity={0.35 + 0.65 * fade(t, 0, 0.8)}>
          <circle cx={C[0]} cy={C[1]} r={64} className="fig-box fig-red" />
          <Glyph shape="square" x={C[0]} y={C[1] - 30} size={26} tone="red" />
          <Label x={C[0]} y={C[1] + 2} size={17} weight={700}>
            La personne
          </Label>
          <Label x={C[0]} y={C[1] + 22} size={14} muted>
            ses demandes,
          </Label>
          <Label x={C[0]} y={C[1] + 39} size={14} muted>
            ses priorités
          </Label>
        </g>
        {/* entrée dans la boucle */}
        <Arrow from={[FIRST[0] + 50, FIRST[1] + 28]} to={[at(0)[0] - 78, at(0)[1] - 8]} bend={-10} progress={prog(t, s[1].at - 0.3, 0.9)} />
        {/* la boucle */}
        {[0, 1, 2, 3].map((i) => (
          <Arrow key={i} from={at(i, 22)} to={at(i + 1, -22)} bend={-16} progress={prog(t, s[i + 2].at - 0.3, 0.9)} />
        ))}
        <Arrow from={at(4, 20)} to={at(5, -34)} bend={-18} tone="red" width={2.6} progress={prog(t, s[5].at + 2.4, 1.2)} />
        <Label x={86} y={128} size={15} weight={700} opacity={fade(t, s[5].at + 3.2, 0.6)} lines={["nouveau", "tour"]} />
        {node(0, FIRST[0], FIRST[1], ["Premier contact"], ["la demande"])}
        {RING.map((n, i) => {
          const [x, y] = at(i);
          return node(i + 1, x, y, n.title, n.lines);
        })}
      </>
    );
  }
};
