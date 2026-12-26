import { Num, Svg, Txt } from "../kit";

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
const XS = [66, 203, 340, 477, 614];
/** Les séances et le transfert sont le cœur du programme. */
const coeur = (i: number) => i === 5 || i === 6;

export function DixEtapes() {
  const pos = (i: number): [number, number] => (i < 5 ? [XS[i], 66] : [XS[9 - i], 172]);
  return (
    <Svg id="dix-etapes" h={240} narrow={{ h: 446, children: <Narrow /> }} title="Dix étapes, de l’indication à la suite du plan de suivi" desc="Indication, information, évaluation, restitution et objectifs, choix du programme et du cadre, séances, transfert, point intermédiaire, réévaluation, compte rendu et suite du plan de suivi individualisé.">
      <path d="M66 66 H614 C684 66 684 172 614 172 H66" className="f-rail" />
      {STEPS.map((s, i) => {
        const [x, y] = pos(i);
        return (
          <g key={s[0]}>
            <Num x={x} y={y} n={i + 1} tone={coeur(i) ? "fig1" : "fig2"} />
            <Txt x={x} y={i < 5 ? y - 28 - (s.length - 1) * 22 : y + 40} bold={coeur(i)} tone={coeur(i) ? "fig1" : undefined} lines={s} />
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
      <path d={`M16 16 V${16 + 9 * 46}`} className="f-rail" />
      {STEPS.map((s, i) => {
        const y = 16 + i * 46;
        const court = s.join(" ");
        return (
          <g key={s[0]}>
            <Num x={16} y={y} n={i + 1} tone={coeur(i) ? "fig1" : "fig2"} />
            <Txt x={44} y={y + 6} anchor="start" bold={coeur(i)} tone={coeur(i) ? "fig1" : undefined} lines={court.length > 27 ? s : [court]} />
          </g>
        );
      })}
    </>
  );
}
