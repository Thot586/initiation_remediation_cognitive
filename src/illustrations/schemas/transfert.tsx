import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 8 : transfert proche et transfert lointain, et ce qui le prépare. */
export function Transfert() {
  return (
    <Svg id="transfert" h={316} narrow={{ h: narrowH, children: <Narrow /> }} title="Du transfert proche au transfert lointain" desc="Un exercice entraîné en séance se transfère d’abord vers d’autres tâches cognitives, c’est le transfert proche, puis vers la vie quotidienne, c’est le transfert lointain, qui compte pour la personne et n’est jamais automatique. Il se prépare : objectifs fonctionnels, stratégies explicites, tâches à domicile, liens faits en séance, entourage.">
      <Card x={0} y={0} w={176} h={82} title={["Exercice", "en séance"]} />
      <Card x={252} y={0} w={176} h={82} tone="fig1" title={["Autres tâches", "cognitives"]} />
      <Card x={504} y={0} w={176} h={82} tone="fig1" variant="plein" title={["Vie", "quotidienne"]} />
      <Wire pts={[[179, 41], [249, 41]]} tone="fig1" />
      <Wire pts={[[431, 41], [501, 41]]} tone="fig1" />
      <Txt x={214} y={110} bold lines={["transfert", "proche"]} />
      <Txt x={466} y={110} bold lines={["transfert lointain :", "celui qui compte"]} />
      <Txt x={340} y={178} size={22} title italic tone="fig2">
        « Où pourriez-vous l’utiliser cette semaine ? »
      </Txt>
      <Card x={0} y={204} w={680} h={112} variant="tirets" title={["Il se prépare dès le premier jour"]} text={["objectifs fonctionnels, stratégies explicites,", "tâches à domicile écologiques, liens faits en séance,", "entourage et équipe"]} />
    </Svg>
  );
}

/** Téléphone : du haut vers le bas, de la séance à la vie quotidienne. */
const prepare = { title: ["Il se prépare dès", "le premier jour"], text: ["objectifs fonctionnels,", "stratégies explicites, tâches", "à domicile, liens faits en", "séance, entourage et équipe"] };
const narrowH = 354 + cardH(prepare);

function Narrow() {
  return (
    <>
      <Card x={0} y={0} w={296} h={50} title={["Exercice en séance"]} />
      <Wire pts={[[28, 52], [28, 94]]} tone="fig1" />
      <Txt x={48} y={79} bold anchor="start">
        transfert proche
      </Txt>
      <Card x={0} y={96} w={296} h={50} tone="fig1" title={["Autres tâches cognitives"]} />
      <Wire pts={[[28, 148], [28, 202]]} tone="fig1" />
      <Txt x={48} y={170} bold anchor="start" lines={["transfert lointain :", "celui qui compte"]} />
      <Card x={0} y={204} w={296} h={50} tone="fig1" variant="plein" title={["Vie quotidienne"]} />
      <Txt x={148} y={292} size={19} title italic tone="fig2" lines={["« Où pourriez-vous l’utiliser", "cette semaine ? »"]} />
      <Card x={0} y={354} w={296} variant="tirets" {...prepare} />
    </>
  );
}
