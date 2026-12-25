import { Arrow, Box, Label, Svg, boxH } from "../kit";

/** Chapitre 6 : trois charges médicamenteuses qui pèsent sur la cognition, et le levier de chacune. */
const CHARGES = [
  { tone: "violet" as const, title: ["Correcteurs", "anticholinergiques"], lever: "réduire sur quelques semaines" },
  { tone: "yellow" as const, title: ["Benzodiazépines", "et hypnotiques"], lever: "réduire au rythme de la personne" },
  { tone: "blue" as const, title: ["Antipsychotique au-delà", "de la dose utile"], lever: "chercher la dose minimale efficace" }
];

export function ChargesCognitives() {
  return (
    <Svg
      id="charges-cognitives"
      w={560}
      h={372}
      title="Trois charges qui pèsent sur la cognition"
      narrow={{ h: 589, children: <Narrow /> }}
      desc="À gauche, trois charges médicamenteuses : les correcteurs anticholinergiques, à réduire sur quelques semaines ; les benzodiazépines et hypnotiques, à réduire au rythme de la personne ; un antipsychotique au-delà de la dose utile, pour lequel on cherche la dose minimale efficace. À droite, leurs effets : attention, mémoire et vitesse diminuées, s’ajoutant aux troubles liés à la maladie. La charge anticholinergique est aussi liée à des progrès moindres en remédiation cognitive."
    >
      {CHARGES.map((c, i) => {
        const y = 10 + i * 122;
        return (
          <g key={c.lever}>
            <Box x={10} y={y} w={250} h={72} tone={c.tone} title={c.title} size={16} />
            <Label x={135} y={y + 94} size={13.5} muted italic>
              {c.lever}
            </Label>
            <Arrow from={[264, y + 36]} to={[322, 150 + (i - 1) * 24]} width={2.2} />
          </g>
        );
      })}
      <Box x={328} y={86} w={222} h={128} tone="red" strong title={["Attention, mémoire", "et vitesse en baisse"]} lines={["s’ajoutent aux troubles", "liés à la maladie"]} size={16} />
      <Arrow from={[439, 218]} to={[439, 258]} width={2.4} />
      <Box x={328} y={262} w={222} h={72} tone="plain" dashed title={["Anticholinergiques : moins de", "progrès en remédiation"]} size={14} />
    </Svg>
  );
}

/** Téléphone : les trois charges, puis leur effet, puis la conséquence. */
function Narrow() {
  const rows = [
    { tone: "violet" as const, title: ["Correcteurs", "anticholinergiques"], lever: ["réduire sur quelques semaines"] },
    { tone: "yellow" as const, title: ["Benzodiazépines", "et hypnotiques"], lever: ["réduire au rythme", "de la personne"] },
    { tone: "blue" as const, title: ["Antipsychotique au-delà", "de la dose utile"], lever: ["chercher la dose", "minimale efficace"] }
  ];
  let y = 0;
  const cadres = rows.map((r) => {
    const top = y;
    const h = boxH(r.title.length, r.lever.length);
    y += h + 8;
    return <Box key={r.title.join(" ")} x={0} y={top} w={320} h={h} tone={r.tone} title={r.title} lines={r.lever} />;
  });
  const h = boxH(2, 2);
  return (
    <>
      {cadres}
      <Arrow from={[160, y]} to={[160, y + 26]} width={2.6} />
      <Box x={0} y={y + 30} w={320} h={h} tone="red" strong title={["Attention, mémoire et", "vitesse en baisse"]} lines={["s’ajoute aux troubles", "liés à la maladie"]} />
      <Arrow from={[160, y + 34 + h]} to={[160, y + 58 + h]} width={2.4} />
      <Box x={0} y={y + 62 + h} w={320} h={boxH(3)} tone="plain" dashed title={["Anticholinergiques :", "moins de progrès", "en remédiation"]} />
    </>
  );
}
