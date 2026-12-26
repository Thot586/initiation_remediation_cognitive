import { Card, cardH, Svg, Txt, W, Wire } from "../kit";

/** Chapitre 5 : le modèle de la Classification internationale du fonctionnement (CIF), avec un exemple par case. */
const MID = [
  { x: 0, title: ["Fonctions", "du corps"], one: "Fonctions du corps", text: ["ex. attention,", "mémoire"], line: "ex. attention, mémoire" },
  { x: 240, title: ["Activités"], one: "Activités", text: ["ex. préparer", "un repas"], line: "ex. préparer un repas" },
  { x: 480, title: ["Participation"], one: "Participation", text: ["ex. travailler,", "voir des amis"], line: "ex. travailler, voir des amis" }
];
const MW = 200;

export function LeModeleDeLaClassificationInternationaleDuFonctionnement() {
  return (
    <Svg
      id="le-modele-de-la-classification-internationale-du-fonctionnement"
      h={448}
      title="Le modèle de la Classification internationale du fonctionnement (CIF)"
      narrow={{ h: NARROW_H, children: <Narrow /> }}
      desc="En haut, le problème de santé. Au milieu, trois niveaux qui interagissent : les fonctions du corps (par exemple l’attention et la mémoire), les activités (par exemple préparer un repas) et la participation (par exemple travailler, voir des amis). En bas, le contexte : les facteurs environnementaux (transports, regard des autres, aides) et les facteurs personnels (âge, histoire, motivation). Toutes les flèches vont dans les deux sens."
    >
      <Card x={220} y={0} w={240} tone="fig3" title={["Problème de santé"]} text={["trouble, maladie"]} />
      <Wire pts={[[100, 125], [100, 100], [580, 100], [580, 125]]} heads="both" />
      <Wire pts={[[340, 79], [340, 125]]} heads="both" />
      {MID.map((m) => (
        <Card key={m.one} x={m.x} y={128} w={MW} h={118} tone="fig1" title={m.title} text={m.text} />
      ))}
      <Wire pts={[[202, 187], [238, 187]]} heads="both" />
      <Wire pts={[[442, 187], [478, 187]]} heads="both" />
      {/* le contexte agit sur les trois niveaux, et réciproquement */}
      <Wire pts={[[100, 249], [100, 282], [580, 282], [580, 249]]} heads="both" />
      <Wire pts={[[340, 282], [340, 249]]} />
      <Wire pts={[[180, 282], [180, 317]]} />
      <Wire pts={[[500, 282], [500, 317]]} />
      <Card x={30} y={320} w={300} h={96} tone="fig4" title={["Facteurs environnementaux"]} text={["ex. transports, regard", "des autres, aides"]} />
      <Card x={350} y={320} w={300} h={96} tone="fig4" title={["Facteurs personnels"]} text={["ex. âge, histoire,", "motivation"]} />
      <Txt x={W / 2} y={442} muted italic>
        Tout interagit, dans les deux sens.
      </Txt>
    </Svg>
  );
}

/** Téléphone : les trois niveaux s'empilent sous le problème de santé, le contexte en dessous. */
const h = cardH({ title: ["x"], text: ["x"] });
const env = cardH({ title: ["x"], text: ["x", "x"] });
const contexte = 4 * h + 3 * 26 + 30;
const NARROW_H = contexte + env + 8 + h + 58;

function Narrow() {
  return (
    <>
      <Card x={20} y={0} w={256} tone="fig3" title={["Problème de santé"]} text={["trouble, maladie"]} />
      {MID.map((l, i) => {
        const y = h + 26 + i * (h + 26);
        return (
          <g key={l.one}>
            <Wire pts={[[148, y - 24], [148, y - 2]]} heads="both" />
            <Card x={0} y={y} w={296} tone="fig1" title={[l.one]} text={[l.line]} />
          </g>
        );
      })}
      <Wire pts={[[148, contexte - 28], [148, contexte - 2]]} heads="both" />
      <Card x={0} y={contexte} w={296} tone="fig4" title={["Facteurs environnementaux"]} text={["transports, regard", "des autres, aides"]} />
      <Card x={0} y={contexte + env + 8} w={296} tone="fig4" title={["Facteurs personnels"]} text={["âge, histoire, motivation"]} />
      <Txt x={148} y={contexte + env + 8 + h + 28} muted italic lines={["Tout interagit,", "dans les deux sens."]} />
    </>
  );
}
