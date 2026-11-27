import { Arrow, Box, Svg } from "../kit";

/** Chapitre 5 : les trois niveaux de la stigmatisation. */
export function Stigmatisation() {
  return (
    <Svg id="stigmatisation" w={560} h={274} title="Trois niveaux de stigmatisation" desc="Les stéréotypes, ce que l’on pense, par exemple « dangereux » ; les préjugés, ce que l’on ressent, peur et rejet ; les discriminations, ce que l’on fait, refus d’un logement ou d’un emploi. La stigmatisation est aussi structurelle et existe dans les soins.">
      <Box x={10} y={20} w={166} h={150} tone="yellow" title={["Stéréotypes"]} lines={["ce que l’on pense", "", "« les personnes", "avec une schizo-", "phrénie sont", "dangereuses »"]} size={16} />
      <Box x={197} y={20} w={166} h={150} tone="red" title={["Préjugés"]} lines={["ce que l’on ressent", "", "peur, rejet"]} size={16} />
      <Box x={384} y={20} w={166} h={150} tone="violet" strong title={["Discriminations"]} lines={["ce que l’on fait", "", "refus d’un logement,", "d’un emploi"]} size={16} />
      <Arrow from={[178, 95]} to={[194, 95]} width={2.6} size={8} />
      <Arrow from={[365, 95]} to={[381, 95]} width={2.6} size={8} />
      <Box x={10} y={190} w={540} h={72} dashed title={["Aussi structurelle, et jusque dans les soins"]} lines={["règles, budgets, symptômes physiques attribués à tort au trouble psychique"]} size={16} />
    </Svg>
  );
}
