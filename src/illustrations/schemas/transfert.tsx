import { Arrow, Box, Label, Svg } from "../kit";

/** Chapitre 8 : transfert proche et transfert lointain, et ce qui le prépare. */
export function Transfert() {
  return (
    <Svg id="transfert" w={560} h={344} narrow={{ h: 428, children: <Narrow /> }} title="Du transfert proche au transfert lointain" desc="Un exercice entraîné en séance se transfère d’abord vers d’autres tâches cognitives, c’est le transfert proche, puis vers la vie quotidienne, c’est le transfert lointain, qui compte pour la personne et n’est jamais automatique. Il se prépare : objectifs fonctionnels, stratégies explicites, tâches à domicile, liens faits en séance, entourage.">
      <Box x={10} y={30} w={160} h={84} tone="plain" title={["Exercice", "en séance"]} size={16} />
      <Box x={200} y={30} w={160} h={84} tone="yellow" title={["Autres tâches", "cognitives"]} size={16} />
      <Box x={390} y={30} w={160} h={84} tone="green" strong title={["Vie", "quotidienne"]} size={16} />
      <Arrow from={[172, 72]} to={[197, 72]} width={2.6} size={8} />
      <Arrow from={[362, 72]} to={[387, 72]} width={2.6} size={8} />
      <Label x={185} y={146} size={14} weight={700} lines={["transfert", "proche"]} />
      <Label x={375} y={146} size={14} weight={700} lines={["transfert lointain :", "celui qui compte"]} />
      <rect x={70} y={174} width={420} height={30} rx={15} className="fig-box fig-green" strokeWidth={1.6} />
      <Label x={280} y={194} size={15} weight={700} italic>
        « Où pourriez-vous l’utiliser cette semaine ? »
      </Label>
      <Box x={10} y={214} w={540} h={118} dashed title={["Il se prépare dès le premier jour"]} lines={["objectifs fonctionnels, stratégies explicites,", "tâches à domicile écologiques, liens faits en séance,", "entourage et équipe"]} size={16} />
    </Svg>
  );
}

/** Téléphone : du haut vers le bas, de la séance à la vie quotidienne. */
function Narrow() {
  return (
    <>
      <Box x={0} y={0} w={320} h={48} tone="plain" title={["Exercice en séance"]} size={15} />
      <Arrow from={[40, 52]} to={[40, 82]} width={2.6} size={8} />
      <Label x={58} y={72} size={13.5} weight={700} anchor="start">
        transfert proche
      </Label>
      <Box x={0} y={86} w={320} h={48} tone="yellow" title={["Autres tâches cognitives"]} size={15} />
      <Arrow from={[40, 138]} to={[40, 178]} width={2.6} size={8} />
      <Label x={58} y={154} size={13.5} weight={700} anchor="start" lines={["transfert lointain :", "celui qui compte"]} />
      <Box x={0} y={182} w={320} h={48} tone="green" strong title={["Vie quotidienne"]} size={15} />
      <rect x={0} y={246} width={320} height={50} rx={25} className="fig-box fig-green" strokeWidth={1.6} />
      <Label x={160} y={266} size={14} weight={700} italic lines={["« Où pourriez-vous l’utiliser", "cette semaine ? »"]} />
      <Box x={0} y={310} w={320} h={114} dashed title={["Il se prépare dès le premier jour"]} lines={["objectifs fonctionnels, stratégies", "explicites, tâches à domicile,", "liens faits en séance,", "entourage et équipe"]} size={15} />
    </>
  );
}
