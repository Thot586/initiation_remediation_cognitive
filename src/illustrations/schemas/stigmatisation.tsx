import { Card, cardH, Svg, Wire } from "../kit";

/** Chapitre 5 : les trois niveaux de la stigmatisation. */
export function Stigmatisation() {
  return (
    <Svg id="stigmatisation" h={292} narrow={{ h: narrowH, children: <Narrow /> }} title="Trois niveaux de stigmatisation" desc="Les stéréotypes, ce que l’on pense, par exemple « dangereux » ; les préjugés, ce que l’on ressent, peur et rejet ; les discriminations, ce que l’on fait, refus d’un logement ou d’un emploi. La stigmatisation est aussi structurelle et existe dans les soins.">
      <Card x={0} y={0} w={204} h={188} tone="fig3" titleSize={22} title={["Stéréotypes"]} text={["ce que l’on pense", "", "« les personnes", "avec une", "schizophrénie sont", "dangereuses »"]} top />
      <Card x={238} y={0} w={204} h={188} tone="fig3" titleSize={22} title={["Préjugés"]} text={["ce que l’on ressent", "", "peur, rejet"]} top />
      <Card x={476} y={0} w={204} h={188} tone="fig3" variant="plein" titleSize={22} title={["Discriminations"]} text={["ce que l’on fait", "", "refus d’un logement,", "d’un emploi"]} top />
      <Wire pts={[[207, 94], [235, 94]]} tone="fig3" />
      <Wire pts={[[445, 94], [473, 94]]} tone="fig3" />
      <Card x={0} y={212} w={680} h={80} variant="tirets" title={["Aussi structurelle, et jusque dans les soins"]} text={["règles, budgets, symptômes physiques attribués à tort au trouble psychique"]} />
    </Svg>
  );
}

/** Téléphone : les trois niveaux s'enchaînent de haut en bas. */
const PENSE = ["ce que l’on pense :", "« les personnes avec une", "schizophrénie sont", "dangereuses »"];
const RESSENT = ["ce que l’on ressent :", "peur, rejet"];
const FAIT = ["ce que l’on fait : refus", "d’un logement, d’un emploi"];
const a = cardH({ title: ["x"], text: PENSE });
const b = cardH({ title: ["x"], text: RESSENT });
const y1 = a + 24;
const y2 = y1 + b + 24;
const y3 = y2 + b + 20;
const dernier = { title: ["Aussi structurelle, et", "jusque dans les soins"], text: ["règles, budgets, symptômes", "physiques attribués à tort", "au trouble psychique"] };
const narrowH = y3 + cardH(dernier);

function Narrow() {
  return (
    <>
      <Card x={0} y={0} w={296} tone="fig3" title={["Stéréotypes"]} text={PENSE} />
      <Wire pts={[[148, a + 2], [148, y1 - 2]]} tone="fig3" />
      <Card x={0} y={y1} w={296} tone="fig3" title={["Préjugés"]} text={RESSENT} />
      <Wire pts={[[148, y1 + b + 2], [148, y2 - 2]]} tone="fig3" />
      <Card x={0} y={y2} w={296} tone="fig3" variant="plein" title={["Discriminations"]} text={FAIT} />
      <Card x={0} y={y3} w={296} variant="tirets" {...dernier} />
    </>
  );
}
