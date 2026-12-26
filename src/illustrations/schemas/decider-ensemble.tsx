import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 6 : les quatre temps de la décision partagée appliquée au traitement. */
const informer = { title: ["Informer"], text: ["options, bénéfices, risques,", "ce que l’on ne sait pas"] };
const explorer = { title: ["Explorer"], text: ["préférences, craintes,", "projets de la personne"] };
const decider = { title: ["Décider ensemble"], text: ["un accord, un plan écrit"] };
const suivre = { title: ["Suivre"], text: ["signes à surveiller,", "ajustements"] };

export function DeciderEnsemble() {
  return (
    <Svg
      id="decider-ensemble"
      h={338}
      title="Décider ensemble du traitement"
      narrow={{ h: 508, children: <Narrow /> }}
      desc="Quatre temps en boucle. Informer : les options, les bénéfices, les risques et ce que l’on ne sait pas. Explorer : les préférences, les craintes et les projets de la personne. Décider ensemble : un accord et un plan écrit. Suivre : les signes à surveiller et les ajustements, puis on informe à nouveau."
    >
      <Card x={210} y={0} w={260} h={94} tone="fig1" {...informer} />
      <Card x={450} y={122} w={230} h={94} tone="fig1" {...explorer} />
      <Card x={210} y={244} w={260} h={94} tone="fig1" variant="plein" {...decider} />
      <Card x={0} y={122} w={230} h={94} tone="fig1" {...suivre} />
      <Wire pts={[[473, 47], [565, 47], [565, 119]]} tone="fig1" radius={28} />
      <Wire pts={[[565, 219], [565, 291], [473, 291]]} tone="fig1" radius={28} />
      <Wire pts={[[207, 291], [115, 291], [115, 219]]} tone="fig1" radius={28} />
      <Wire pts={[[115, 119], [115, 47], [207, 47]]} tone="fig1" radius={28} />
      <Txt x={340} y={162} size={22} title lines={["avec", "la personne"]} />
    </Svg>
  );
}

/** Téléphone : les quatre temps de haut en bas, puis le retour au premier. */
function Narrow() {
  const h = cardH({ title: ["x"], text: ["x", "x"] });
  const d = cardH({ title: ["x"], text: ["x"] });
  const y = [0, h + 24, 2 * (h + 24), 2 * (h + 24) + d + 24];
  const fin = y[3] + h;
  return (
    <>
      <Card x={0} y={y[0]} w={260} tone="fig1" title={informer.title} text={["options, bénéfices,", "risques, inconnues"]} />
      <Card x={0} y={y[1]} w={260} tone="fig1" title={explorer.title} text={["préférences,", "craintes, projets"]} />
      <Card x={0} y={y[2]} w={260} tone="fig1" variant="plein" {...decider} />
      <Card x={0} y={y[3]} w={260} tone="fig1" {...suivre} />
      {[y[1], y[2], y[3]].map((v) => (
        <Wire key={v} pts={[[130, v - 22], [130, v - 2]]} tone="fig1" />
      ))}
      <Wire pts={[[262, y[3] + h / 2], [285, y[3] + h / 2], [285, h / 2], [263, h / 2]]} tone="fig1" />
      <Txt x={130} y={fin + 40} size={22} title>
        avec la personne
      </Txt>
    </>
  );
}
