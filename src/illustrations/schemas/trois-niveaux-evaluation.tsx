import { Arrow, Box, Svg, boxH } from "../kit";

/** Chapitre 11 : trois niveaux d'évaluation qui convergent vers les objectifs. */
export function TroisNiveauxEvaluation() {
  return (
    <Svg id="trois-niveaux-evaluation" w={560} h={330} narrow={{ h: 566, children: <Narrow /> }} title="Trois niveaux d’évaluation" desc="La performance, mesurée par les tests standardisés ; les répercussions au quotidien, explorées par l’ERF, l’ERF-CS et les mises en situation ; le vécu, recueilli en entretien. Les trois se croisent pour formuler les objectifs de la remédiation.">
      <Box x={10} y={14} w={170} h={150} tone="violet" title={["Performance"]} lines={["Que réussit-elle", "en test, par rapport", "à une population", "de référence ?", "", "bilan standardisé"]} size={16} />
      <Box x={195} y={14} w={170} h={150} tone="yellow" title={["Répercussions"]} lines={["Comment les", "difficultés se voient-", "elles au quotidien ?", "", "échelles ERF, ERF-CS,", "mises en situation"]} size={16} />
      <Box x={380} y={14} w={170} h={150} tone="red" title={["Vécu"]} lines={["Qu’est-ce qui", "la gêne, que veut-", "elle changer ?", "", "entretien, plainte,", "priorités"]} size={16} />
      <Arrow from={[95, 168]} to={[230, 240]} bend={-12} width={2.4} />
      <Arrow from={[280, 168]} to={[280, 236]} width={2.4} />
      <Arrow from={[465, 168]} to={[330, 240]} bend={12} width={2.4} />
      <Box x={130} y={244} w={300} h={70} tone="green" strong title={["Objectifs de remédiation"]} lines={["formulés avec la personne"]} size={17} />
    </Svg>
  );
}

/** Téléphone : les trois niveaux l'un sous l'autre, puis ce qu'ils permettent ensemble. */
function Narrow() {
  const rows = [
    { tone: "violet" as const, title: "Performance", lines: ["Que réussit-elle en test,", "par rapport à une", "population de référence ?"], foot: ["bilan standardisé"] },
    { tone: "yellow" as const, title: "Répercussions", lines: ["Comment ses difficultés", "se voient-elles au", "quotidien ?"], foot: ["échelles ERF, ERF-CS,", "mises en situation"] },
    { tone: "red" as const, title: "Vécu", lines: ["Qu’est-ce qui la gêne,", "que veut-elle changer ?"], foot: ["entretien, plainte,", "priorités"] }
  ];
  let y = 0;
  const cadres = rows.map((r) => {
    const top = y;
    const h = boxH(1, r.lines.length, r.foot.length);
    y += h + 8;
    return <Box key={r.title} x={0} y={top} w={320} h={h} tone={r.tone} title={[r.title]} lines={r.lines} foot={r.foot} />;
  });
  return (
    <>
      {cadres}
      <Arrow from={[160, y]} to={[160, y + 28]} width={2.6} />
      <Box x={0} y={y + 32} w={320} h={boxH(1, 1)} tone="green" strong title={["Objectifs de remédiation"]} lines={["formulés avec la personne"]} />
    </>
  );
}
