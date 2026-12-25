import { Badge, Label, Svg } from "../kit";

/** Chapitre 12 : le déroulé d'un programme de remédiation, en dix étapes. */
const STEPS = [
  ["Indication"],
  ["Information"],
  ["Évaluation"],
  ["Restitution,", "objectifs"],
  ["Programme", "et cadre"],
  ["Séances"],
  ["Transfert"],
  ["Point à", "mi-parcours"],
  ["Réévaluation"],
  ["Compte rendu,", "suite du plan"]
];
const XS = [54, 160, 266, 372, 478];

export function DixEtapes() {
  const pos = (i: number): [number, number] => (i < 5 ? [XS[i], 76] : [XS[9 - i], 196]);
  const path = `M${XS[0]} 76 H${XS[4]} C${XS[4] + 50} 76 ${XS[4] + 50} 196 ${XS[4]} 196 H${XS[0]}`;
  return (
    <Svg id="dix-etapes" w={560} h={268} narrow={{ h: 438, children: <Narrow /> }} title="Dix étapes, de l’indication à la suite du plan de suivi" desc="Indication, information, évaluation, restitution et objectifs, choix du programme et du cadre, séances, transfert, point intermédiaire, réévaluation, compte rendu et suite du plan de suivi individualisé.">
      <path d={path} className="fig-stroke fig-violet" strokeWidth={5} opacity={0.55} />
      {STEPS.map((s, i) => {
        const [x, y] = pos(i);
        return (
          <g key={i}>
            <Badge x={x} y={y} n={i + 1} r={18} tone={i === 5 || i === 6 ? "violet" : "ink"} />
            <Label x={x} y={i < 5 ? y - 30 - (s.length - 1) * 18 : y + 40} size={14} weight={700} lines={s} />
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : une frise verticale, une étape par ligne. */
function Narrow() {
  return (
    <>
      <line x1={18} y1={20} x2={18} y2={20 + 9 * 42} className="fig-stroke fig-violet" strokeWidth={5} opacity={0.55} />
      {STEPS.map((s, i) => {
        const y = 20 + i * 42;
        const court = s.join(" ");
        return (
          <g key={i}>
            <Badge x={18} y={y} n={i + 1} r={16} tone={i === 5 || i === 6 ? "violet" : "ink"} />
            <Label x={46} y={y + 6} weight={700} anchor="start" lines={court.length > 24 ? s : [court]} />
          </g>
        );
      })}
    </>
  );
}
