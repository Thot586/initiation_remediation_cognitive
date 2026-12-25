import { Box, Svg, boxH } from "../kit";

/** Chapitre 3 : les quatre volets de l'évaluation, et le regard de la personne. */
export function QuatreVolets() {
  return (
    <Svg id="quatre-volets" w={560} h={418} narrow={{ h: 813, children: <Narrow /> }} title="Les quatre volets de l’évaluation" desc="Quatre volets autour de ce que l’on cherche, les capacités et les difficultés, les ressources et les besoins. Clinique : symptômes, traitements et santé physique, par le psychiatre, le psychologue et l’infirmier. Neuropsychologique : attention, mémoire, raisonnement et vitesse, par le neuropsychologue. Fonctionnel : gestes du quotidien et autonomie, par l’ergothérapeute, l’infirmier ou l’éducateur. Social : logement, ressources, emploi et entourage, par l’assistant de service social et le conseiller en insertion. En dessous, la personne évalue elle-même ses besoins, ses ressources et sa satisfaction, avec ELADEB, AERES et l’échelle de satisfaction.">
      <line x1={140} y1={112} x2={420} y2={236} className="fig-line" />
      <line x1={420} y1={112} x2={140} y2={236} className="fig-line" />
      <Box x={5} y={10} w={262} h={118} tone="blue" title={["Clinique"]} lines={["symptômes, traitements,", "santé physique"]} foot={["psychiatre, psychologue, infirmier"]} size={16} />
      <Box x={293} y={10} w={262} h={118} tone="violet" title={["Neuropsychologique"]} lines={["attention, mémoire,", "raisonnement, vitesse"]} foot={["neuropsychologue"]} size={16} />
      <Box x={5} y={220} w={262} h={118} tone="yellow" title={["Fonctionnel"]} lines={["gestes du quotidien,", "autonomie, déplacements"]} foot={["ergothérapeute, infirmier, éducateur"]} size={16} />
      <Box x={293} y={220} w={262} h={118} tone="green" title={["Social"]} lines={["logement, ressources,", "emploi, entourage"]} foot={["assistant social, conseiller emploi"]} size={16} />
      <Box x={160} y={140} w={240} h={68} strong title={["On cherche"]} lines={["capacités et difficultés,", "ressources et besoins"]} size={15} />
      <Box x={10} y={352} w={540} h={60} tone="red" strong title={["Et toujours, le regard de la personne"]} lines={["ses besoins, ses ressources, sa satisfaction (ELADEB, AERES)"]} size={15} />
    </Svg>
  );
}

/** Téléphone : ce que l'on cherche, puis les quatre volets, puis le regard de la personne. */
function Narrow() {
  const volets = [
    { tone: "blue" as const, title: "Clinique", lines: ["symptômes, traitements,", "santé physique"], foot: ["psychiatre, psychologue,", "infirmier"] },
    { tone: "violet" as const, title: "Neuropsychologique", lines: ["attention, mémoire,", "raisonnement, vitesse"], foot: ["neuropsychologue"] },
    { tone: "yellow" as const, title: "Fonctionnel", lines: ["gestes du quotidien,", "autonomie"], foot: ["ergothérapeute,", "infirmier, éducateur"] },
    { tone: "green" as const, title: "Social", lines: ["logement, ressources,", "emploi, entourage"], foot: ["assistant social,", "conseiller emploi"] }
  ];
  const tete = boxH(1, 2);
  let y = tete + 14;
  const places = volets.map((v) => {
    const top = y;
    const h = boxH(1, v.lines.length, v.foot.length);
    y += h + 10;
    return { v, top, h };
  });
  return (
    <>
      <Box x={0} y={0} w={320} h={tete} strong title={["On cherche"]} lines={["capacités et difficultés,", "ressources et besoins"]} />
      <line x1={10} y1={tete} x2={10} y2={y - 10} className="fig-line" strokeWidth={2} />
      {places.map(({ v, top, h }) => (
        <g key={v.title}>
          <line x1={10} y1={top + h / 2} x2={20} y2={top + h / 2} className="fig-line" strokeWidth={2} />
          <Box x={20} y={top} w={300} h={h} tone={v.tone} title={[v.title]} lines={v.lines} foot={v.foot} />
        </g>
      ))}
      <Box x={0} y={y + 4} w={320} h={boxH(2, 3)} tone="red" strong title={["Et toujours, le regard", "de la personne"]} lines={["besoins, ressources,", "satisfaction (ELADEB,", "AERES)"]} />
    </>
  );
}
