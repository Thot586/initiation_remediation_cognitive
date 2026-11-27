import { Arrow, Box, Label, Svg } from "../kit";

/** Chapitre 6 : les quatre temps de la décision partagée appliquée au traitement. */
export function DeciderEnsemble() {
  return (
    <Svg
      id="decider-ensemble"
      w={560}
      h={360}
      title="Décider ensemble du traitement"
      desc="Quatre temps en boucle. Informer : les options, les bénéfices, les risques et ce que l’on ne sait pas. Explorer : les préférences, les craintes et les projets de la personne. Décider ensemble : un accord et un plan écrit. Suivre : les signes à surveiller et les ajustements, puis on informe à nouveau."
    >
      <Box x={170} y={8} w={220} h={78} tone="blue" title={["Informer"]} lines={["options, bénéfices, risques,", "ce que l’on ne sait pas"]} size={16} />
      <Box x={350} y={140} w={200} h={78} tone="yellow" title={["Explorer"]} lines={["préférences, craintes,", "projets de la personne"]} size={16} />
      <Box x={170} y={272} w={220} h={78} tone="green" strong title={["Décider ensemble"]} lines={["un accord, un plan écrit"]} size={16} />
      <Box x={10} y={140} w={200} h={78} tone="violet" title={["Suivre"]} lines={["signes à surveiller,", "ajustements"]} size={16} />
      <Arrow from={[392, 60]} to={[454, 134]} bend={-18} width={2.4} />
      <Arrow from={[454, 224]} to={[392, 292]} bend={-18} width={2.4} />
      <Arrow from={[168, 300]} to={[106, 224]} bend={-18} width={2.4} />
      <Arrow from={[106, 134]} to={[168, 60]} bend={-18} width={2.4} />
      <Label x={280} y={176} size={15} weight={700} lines={["avec", "la personne"]} />
    </Svg>
  );
}
