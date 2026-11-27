import { Box, Svg } from "../kit";

/** Chapitre 3 : les quatre volets de l'évaluation, et le regard de la personne. */
export function QuatreVolets() {
  return (
    <Svg id="quatre-volets" w={560} h={392} title="Les quatre volets de l’évaluation" desc="Quatre volets autour des capacités et des difficultés de la personne : clinique, neuropsychologique, fonctionnel, social. En dessous, la personne évalue elle-même sa satisfaction, ses besoins et ses priorités, avec ELADEB, AERES et l’échelle de satisfaction.">
      <line x1={140} y1={104} x2={420} y2={226} className="fig-line" />
      <line x1={420} y1={104} x2={140} y2={226} className="fig-line" />
      <Box x={20} y={20} w={240} h={96} tone="blue" title={["Clinique"]} lines={["psychiatre, psychologue,", "infirmier"]} size={16} />
      <Box x={300} y={20} w={240} h={96} tone="violet" title={["Neuropsychologique"]} lines={["neuropsychologue"]} size={16} />
      <Box x={20} y={214} w={240} h={96} tone="yellow" title={["Fonctionnel"]} lines={["ergothérapeute,", "infirmier, éducateur"]} size={16} />
      <Box x={300} y={214} w={240} h={96} tone="green" title={["Social"]} lines={["assistant de service social,", "conseiller en insertion"]} size={16} />
      <Box x={170} y={130} w={220} h={70} strong title={["Capacités et difficultés,"]} lines={["ressources et besoins"]} size={16} />
      <Box x={20} y={326} w={520} h={54} tone="red" strong title={["Et toujours, le regard de la personne"]} lines={["ELADEB, AERES, échelle de satisfaction"]} size={15} />
    </Svg>
  );
}
