import { Box, Svg } from "../kit";

/** Chapitre 3 : les quatre volets de l'évaluation, et le regard de la personne. */
export function QuatreVolets() {
  return (
    <Svg id="quatre-volets" w={560} h={418} narrow={{ h: 548, children: <Narrow /> }} title="Les quatre volets de l’évaluation" desc="Quatre volets autour de ce que l’on cherche, les capacités et les difficultés, les ressources et les besoins. Clinique : symptômes, traitements et santé physique, par le psychiatre, le psychologue et l’infirmier. Neuropsychologique : attention, mémoire, raisonnement et vitesse, par le neuropsychologue. Fonctionnel : gestes du quotidien et autonomie, par l’ergothérapeute, l’infirmier ou l’éducateur. Social : logement, ressources, emploi et entourage, par l’assistant de service social et le conseiller en insertion. En dessous, la personne évalue elle-même ses besoins, ses ressources et sa satisfaction, avec ELADEB, AERES et l’échelle de satisfaction.">
      <line x1={140} y1={112} x2={420} y2={236} className="fig-line" />
      <line x1={420} y1={112} x2={140} y2={236} className="fig-line" />
      <Box x={10} y={10} w={250} h={118} tone="blue" title={["Clinique"]} lines={["symptômes, traitements,", "santé physique"]} foot={["psychiatre, psychologue, infirmier"]} size={16} />
      <Box x={300} y={10} w={250} h={118} tone="violet" title={["Neuropsychologique"]} lines={["attention, mémoire,", "raisonnement, vitesse"]} foot={["neuropsychologue"]} size={16} />
      <Box x={10} y={220} w={250} h={118} tone="yellow" title={["Fonctionnel"]} lines={["gestes du quotidien,", "autonomie, déplacements"]} foot={["ergothérapeute, infirmier, éducateur"]} size={16} />
      <Box x={300} y={220} w={250} h={118} tone="green" title={["Social"]} lines={["logement, ressources,", "emploi, entourage"]} foot={["assistant social, conseiller emploi"]} size={16} />
      <Box x={160} y={140} w={240} h={68} strong title={["On cherche"]} lines={["capacités et difficultés,", "ressources et besoins"]} size={15} />
      <Box x={10} y={352} w={540} h={60} tone="red" strong title={["Et toujours, le regard de la personne"]} lines={["ses besoins, ses ressources, sa satisfaction (ELADEB, AERES)"]} size={15} />
    </Svg>
  );
}

/** Téléphone : ce que l'on cherche, puis les quatre volets, puis le regard de la personne. */
function Narrow() {
  const volets = [
    { tone: "blue" as const, title: "Clinique", lines: ["symptômes, traitements, santé physique"], foot: "psychiatre, psychologue, infirmier" },
    { tone: "violet" as const, title: "Neuropsychologique", lines: ["attention, mémoire, raisonnement, vitesse"], foot: "neuropsychologue" },
    { tone: "yellow" as const, title: "Fonctionnel", lines: ["gestes du quotidien, autonomie"], foot: "ergothérapeute, infirmier, éducateur" },
    { tone: "green" as const, title: "Social", lines: ["logement, ressources, emploi, entourage"], foot: "assistant social, conseiller emploi" }
  ];
  return (
    <>
      <Box x={0} y={0} w={320} h={66} strong title={["On cherche"]} lines={["capacités et difficultés,", "ressources et besoins"]} size={15} />
      <line x1={10} y1={66} x2={10} y2={448} className="fig-line" strokeWidth={2} />
      {volets.map((v, i) => {
        const y = 80 + i * 94;
        return (
          <g key={v.title}>
            <line x1={10} y1={y + 42} x2={20} y2={y + 42} className="fig-line" strokeWidth={2} />
            <Box x={20} y={y} w={300} h={84} tone={v.tone} title={[v.title]} lines={v.lines} foot={[v.foot]} size={15} />
          </g>
        );
      })}
      <Box x={0} y={460} w={320} h={84} tone="red" strong title={["Et toujours, le regard", "de la personne"]} lines={["besoins, ressources, satisfaction", "(ELADEB, AERES)"]} size={15} />
    </>
  );
}
