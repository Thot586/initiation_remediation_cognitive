import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 6 : trois charges médicamenteuses qui pèsent sur la cognition, et le levier de chacune. */
const CHARGES: { title: string[]; lever: string[]; narrow?: string[] }[] = [
  { title: ["Correcteurs", "anticholinergiques"], lever: ["réduire sur quelques semaines"] },
  { title: ["Benzodiazépines", "et hypnotiques"], lever: ["réduire au rythme de la personne"], narrow: ["réduire au rythme", "de la personne"] },
  { title: ["Antipsychotique au-delà", "de la dose utile"], lever: ["chercher la dose minimale efficace"], narrow: ["chercher la dose", "minimale efficace"] }
];
const CH = cardH({ title: ["x", "x"] });

export function ChargesCognitives() {
  return (
    <Svg
      id="charges-cognitives"
      h={370}
      title="Trois charges qui pèsent sur la cognition"
      narrow={{ h: narrowH, children: <Narrow /> }}
      desc="À gauche, trois charges médicamenteuses : les correcteurs anticholinergiques, à réduire sur quelques semaines ; les benzodiazépines et hypnotiques, à réduire au rythme de la personne ; un antipsychotique au-delà de la dose utile, pour lequel on cherche la dose minimale efficace. À droite, leurs effets : attention, mémoire et vitesse diminuées, s’ajoutant aux troubles liés à la maladie. La charge anticholinergique est aussi liée à des progrès moindres en remédiation cognitive."
    >
      <Wire pts={[[292, 37], [340, 37], [340, 161], [387, 161]]} tone="fig3" />
      <Wire pts={[[292, 285], [340, 285], [340, 161], [387, 161]]} tone="fig3" />
      <Wire pts={[[292, 161], [387, 161]]} tone="fig3" />
      {CHARGES.map((c, i) => {
        const y = i * 124;
        return (
          <g key={c.title[0]}>
            <Card x={0} y={y} w={290} h={CH} tone="fig3" title={c.title} />
            <Txt x={145} y={y + CH + 24} tone="fig1" bold>
              {c.lever[0]}
            </Txt>
          </g>
        );
      })}
      <Card x={390} y={90} w={290} h={142} tone="fig3" variant="plein" titleSize={22} title={["Attention, mémoire", "et vitesse en baisse"]} text={["s’ajoutent aux troubles", "liés à la maladie"]} />
      <Wire pts={[[535, 234], [535, 268]]} tone="fig3" />
      <Card x={390} y={270} w={290} variant="tirets" title={["Anticholinergiques :", "moins de progrès", "en remédiation"]} />
    </Svg>
  );
}

/** Téléphone : les trois charges, puis leur effet, puis la conséquence. */
const cadres = (() => {
  let y = 0;
  return CHARGES.map((c) => {
    const lever = c.narrow ?? c.lever;
    const top = y;
    y += CH + 8 + lever.length * 22 + 16;
    return { c, lever, top };
  });
})();
const effet = cadres[2].top + CH + 8 + cadres[2].lever.length * 22 + 36;
const effetH = cardH({ title: ["x", "x"], text: ["x", "x"] });
const narrowH = effet + effetH + 28 + cardH({ title: ["x", "x", "x"] });

function Narrow() {
  return (
    <>
      {cadres.map(({ c, lever, top }) => (
        <g key={c.title[0]}>
          <Card x={0} y={top} w={296} h={CH} tone="fig3" title={c.title} />
          <Txt x={148} y={top + CH + 24} tone="fig1" bold lines={lever} />
        </g>
      ))}
      <Wire pts={[[148, effet - 28], [148, effet - 2]]} tone="fig3" />
      <Card x={0} y={effet} w={296} tone="fig3" variant="plein" title={["Attention, mémoire et", "vitesse en baisse"]} text={["s’ajoutent aux troubles", "liés à la maladie"]} />
      <Wire pts={[[148, effet + effetH + 2], [148, effet + effetH + 26]]} tone="fig3" />
      <Card x={0} y={effet + effetH + 28} w={296} variant="tirets" title={["Anticholinergiques :", "moins de progrès", "en remédiation"]} />
    </>
  );
}
