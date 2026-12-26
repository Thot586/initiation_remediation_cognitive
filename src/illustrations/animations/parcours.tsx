import { Card, cardH, fade, Num, prog, Txt, Wire, type Pt, type Tone, type Variant } from "../kit";
import { stepIndex, type Scene } from "./types";

/*
 * Chapitre 3 : les six étapes du parcours. Le premier contact a lieu une fois ;
 * les cinq étapes suivantes forment une boucle, relancée à chaque réévaluation.
 */
const NODES = [
  { title: "Premier contact", lines: ["ce que la personne", "demande"] },
  { title: "Évaluation", lines: ["clinique, cognitive,", "fonctionnelle, sociale"] },
  { title: "Synthèse", lines: ["l’équipe croise", "ses regards"] },
  { title: "Restitution", lines: ["à la personne,", "forces d’abord"] },
  { title: "Plan de suivi", lines: ["objectifs choisis", "avec la personne"] },
  { title: "Réévaluation", lines: ["en général", "tous les six mois"] }
];
const BH = cardH({ title: ["x"], text: ["x", "x"] });

/** Étape en cours, déjà faite ou à venir : teinte du cadre, netteté. */
function state(t: number, k: number) {
  const cur = stepIndex(parcours, t);
  const tone: Tone = k <= cur ? "fig1" : "neutre";
  const variant: Variant = k === cur ? "plein" : k < cur ? "pale" : "contour";
  return { tone, variant, off: k > cur, opacity: 0.45 + 0.55 * fade(t, parcours.steps[k].at, 0.7) };
}

function Node({ t, k, x, y, w }: { t: number; k: number; x: number; y: number; w: number }) {
  const { tone, variant, off, opacity } = state(t, k);
  return (
    <g opacity={opacity}>
      <Card x={x} y={y} w={w} tone={tone} variant={variant} title={[NODES[k].title]} text={NODES[k].lines} />
      <Num x={x} y={y} n={k + 1} tone={tone} off={off} />
    </g>
  );
}

/* Coin supérieur gauche de chaque cadre, version large : le premier contact, puis la boucle. */
const PLACES: Pt[] = [
  [14, 12],
  [280, 12],
  [472, 132],
  [410, 322],
  [130, 322],
  [14, 156]
];
/* Entrée dans la boucle, puis d'un cadre au suivant. */
const LINKS: Pt[][] = [
  [[216, 60], [277, 60]],
  [[482, 60], [590, 60], [590, 129]],
  [[590, 231], [590, 319]],
  [[408, 370], [332, 370]],
  [[128, 370], [80, 370], [80, 255]]
];

function Wide({ t }: { t: number }) {
  const s = parcours.steps;
  const again = prog(t, s[5].at + 2.4, 1.2);
  return (
    <>
      <circle cx={340} cy={232} r={72} className="f-card f-card--contour ton-fig1" />
      <Txt x={340} y={222} size={19} title>
        La personne
      </Txt>
      <Txt x={340} y={246} muted lines={["ses demandes,", "ses priorités"]} />
      {LINKS.map((pts, i) => (
        <g key={i}>
          <Wire pts={pts} opacity={0.25} />
          <Wire pts={pts} progress={prog(t, s[i + 1].at - 0.3, 0.9)} />
        </g>
      ))}
      {/* la réévaluation relance une évaluation */}
      <Wire pts={[[170, 153], [170, 132], [330, 132], [330, 111]]} tone="fig1" width={3} progress={again} />
      <Txt x={342} y={139} bold anchor="start" tone="fig1" opacity={fade(t, s[5].at + 3.2, 0.6)}>
        nouveau tour
      </Txt>
      {PLACES.map(([x, y], k) => (
        <Node key={k} t={t} k={k} x={x} y={y} w={200} />
      ))}
    </>
  );
}

/* Téléphone : les étapes en colonne ; la flèche de droite relance la boucle. */
const PAS = BH + 20;
const TOP = BH + 24;
const Y = (k: number) => TOP + k * PAS;

function Narrow({ t }: { t: number }) {
  const s = parcours.steps;
  return (
    <>
      <Card x={0} y={0} w={296} tone="fig1" variant="contour" title={["La personne au centre"]} text={["ses demandes,", "ses priorités"]} />
      {NODES.slice(1).map((n, i) => (
        <g key={n.title}>
          <Wire pts={[[124, Y(i) + BH + 2], [124, Y(i + 1) - 2]]} opacity={0.25} />
          <Wire pts={[[124, Y(i) + BH + 2], [124, Y(i + 1) - 2]]} progress={prog(t, s[i + 1].at - 0.3, 0.9)} />
        </g>
      ))}
      <Wire pts={[[234, Y(5) + BH / 2], [272, Y(5) + BH / 2], [272, Y(1) + BH / 2], [235, Y(1) + BH / 2]]} tone="fig1" width={3} progress={prog(t, s[5].at + 2.4, 1.2)} />
      <Txt x={296} y={Y(5) + BH + 24} bold anchor="end" tone="fig1" opacity={fade(t, s[5].at + 3.2, 0.6)}>
        nouveau tour
      </Txt>
      {NODES.map((n, k) => (
        <Node key={n.title} t={t} k={k} x={16} y={Y(k)} w={216} />
      ))}
    </>
  );
}

export const parcours: Scene = {
  id: "parcours",
  title: "Le parcours de réhabilitation, une boucle",
  desc: "Après le premier contact, où l’on recueille la demande de la personne, cinq étapes forment une boucle autour d’elle : l’évaluation, clinique, cognitive, fonctionnelle et sociale ; la synthèse, où l’équipe croise ses regards ; la restitution à la personne, en commençant par ses forces ; le plan de suivi individualisé, aux objectifs choisis avec elle ; la réévaluation, en général tous les six mois, qui relance une nouvelle évaluation.",
  w: 680,
  h: 424,
  duration: 33,
  steps: [
    { at: 0, title: "Premier contact", caption: "On vérifie l’indication et, surtout, la demande : qu’est-ce que la personne attend ?" },
    { at: 5, title: "Évaluation", caption: "Chaque professionnel explore un volet (clinique, neuropsychologique, fonctionnel, social), les capacités autant que les difficultés." },
    { at: 10.5, title: "Synthèse", caption: "Les intervenants croisent leurs regards et formulent des hypothèses, sans décider à la place de la personne." },
    { at: 15.5, title: "Restitution", caption: "Les résultats sont expliqués à la personne, en commençant par ses ressources." },
    { at: 20.5, title: "Plan de suivi", caption: "Avec elle, on choisit les domaines prioritaires, on formule les objectifs avec ses mots et on décide des soins." },
    { at: 26, title: "Réévaluation", caption: "Le plan est revu à échéance convenue, souvent tous les six mois, ou à la demande : la boucle repart avec une nouvelle évaluation." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: Y(5) + BH + 32, Frame: Narrow }
};
