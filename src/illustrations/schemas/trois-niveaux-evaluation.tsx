import { Card, cardH, Svg, Wire, type Tone } from "../kit";

/** Chapitre 11 : trois niveaux d'évaluation qui convergent vers les objectifs. */
const NIVEAUX: { tone: Tone; title: string; text: string[]; foot: string[]; narrow: string[] }[] = [
  { tone: "fig4", title: "Performance", text: ["Que réussit-elle", "en test, par rapport", "à une population", "de référence ?"], foot: ["bilan standardisé"], narrow: ["Que réussit-elle en test,", "par rapport à une", "population de référence ?"] },
  { tone: "fig2", title: "Répercussions", text: ["Comment les", "difficultés", "se voient-elles", "au quotidien ?"], foot: ["échelles ERF, ERF-CS,", "mises en situation"], narrow: ["Comment ses difficultés", "se voient-elles au", "quotidien ?"] },
  { tone: "fig5", title: "Vécu", text: ["Qu’est-ce qui", "la gêne,", "que veut-elle", "changer ?"], foot: ["entretien, plainte,", "priorités"], narrow: ["Qu’est-ce qui la gêne,", "que veut-elle changer ?"] }
];
const OBJECTIFS = { title: ["Objectifs de remédiation"], text: ["formulés avec la personne"] };
const H = cardH({ title: ["x"], text: ["x", "x", "x", "x"], foot: ["x", "x"], titleSize: 22 });

export function TroisNiveauxEvaluation() {
  return (
    <Svg id="trois-niveaux-evaluation" h={H + 138} narrow={{ h: narrowH, children: <Narrow /> }} title="Trois niveaux d’évaluation" desc="La performance, mesurée par les tests standardisés ; les répercussions au quotidien, explorées par l’ERF, l’ERF-CS et les mises en situation ; le vécu, recueilli en entretien. Les trois se croisent pour formuler les objectifs de la remédiation.">
      {NIVEAUX.map((n, i) => (
        <Card key={n.title} x={i * 232} y={0} w={216} h={H} tone={n.tone} titleSize={22} title={[n.title]} text={n.text} foot={n.foot} top />
      ))}
      <Wire pts={[[108, H + 2], [108, H + 28], [340, H + 28], [340, H + 58]]} />
      <Wire pts={[[572, H + 2], [572, H + 28], [340, H + 28], [340, H + 58]]} />
      <Wire pts={[[340, H + 2], [340, H + 58]]} />
      <Card x={180} y={H + 60} w={320} h={78} tone="fig1" variant="plein" titleSize={22} {...OBJECTIFS} />
    </Svg>
  );
}

/** Téléphone : les trois niveaux l'un sous l'autre, puis ce qu'ils permettent ensemble. */
const cadres = (() => {
  let y = 0;
  return NIVEAUX.map((n) => {
    const top = y;
    y += cardH({ title: [n.title], text: n.narrow, foot: n.foot }) + 8;
    return { n, top };
  });
})();
const fin = cadres[2].top + cardH({ title: ["x"], text: NIVEAUX[2].narrow, foot: NIVEAUX[2].foot });
const narrowH = fin + 34 + cardH(OBJECTIFS);

function Narrow() {
  return (
    <>
      {cadres.map(({ n, top }) => (
        <Card key={n.title} x={0} y={top} w={296} tone={n.tone} title={[n.title]} text={n.narrow} foot={n.foot} />
      ))}
      <Wire pts={[[148, fin + 2], [148, fin + 32]]} />
      <Card x={0} y={fin + 34} w={296} tone="fig1" variant="plein" {...OBJECTIFS} />
    </>
  );
}
