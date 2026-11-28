import { Arrow, Box, Label, Svg } from "../kit";

/** Chapitre 3 : une ligne du plan de suivi individualisé, d'après l'exemple fictif de Mme L.. */
export function LignePsi() {
  return (
    <Svg id="ligne-psi" w={560} h={364} narrow={{ h: 516, children: <Narrow /> }} title="Une ligne du plan de suivi individualisé (PSI)" desc="Domaine formation et emploi, exemple fictif de Mme L. Situation actuelle : sans emploi depuis quatre ans, six ans d’expérience d’aide-soignante. Situation souhaitée, avec ses mots : retravailler auprès de personnes âgées, à temps partiel. Ressources : expérience, motivation ; freins : lenteur, peur de ne pas tenir le rythme. Soins proposés : emploi accompagné, remédiation cognitive de l’attention et de la vitesse, point sur le cumul de l’allocation et d’un salaire.">
      <Label x={20} y={24} size={15} weight={700} anchor="start">
        Domaine : formation et emploi
      </Label>
      <Label x={540} y={24} size={13} anchor="end" muted italic>
        Mme L., cas fictif
      </Label>
      <Box x={20} y={42} w={240} h={112} title={["Situation actuelle"]} lines={["sans emploi depuis 4 ans ;", "6 ans d’expérience", "d’aide-soignante"]} size={16} />
      <Box x={300} y={42} w={240} h={112} tone="red" strong title={["Situation souhaitée"]} lines={["« Je voudrais retravailler", "auprès de personnes âgées,", "à temps partiel. »"]} size={16} />
      <Arrow from={[262, 98]} to={[296, 98]} width={2.6} />
      <Box x={20} y={196} w={240} h={148} tone="green" title={["Ressources et freins"]} lines={["+ expérience, motivation", "− lenteur, peur de ne pas", "   tenir le rythme"]} size={16} align="start" />
      <Box x={300} y={196} w={240} h={148} tone="blue" title={["Soins proposés"]} lines={["emploi accompagné ;", "remédiation cognitive", "(attention, vitesse) ;", "cumul de l’allocation", "handicap et d’un salaire"]} size={16} />
      <Arrow from={[420, 158]} to={[420, 192]} width={2.4} />
      <Arrow from={[262, 270]} to={[296, 270]} width={2.4} />
    </Svg>
  );
}

/** Téléphone : la ligne se lit de haut en bas. */
function Narrow() {
  return (
    <>
      <Label x={0} y={16} size={14} weight={700} anchor="start">
        Domaine : formation et emploi
      </Label>
      <Label x={320} y={34} size={13} anchor="end" muted italic>
        Mme L., cas fictif
      </Label>
      <Box x={0} y={44} w={320} h={84} title={["Situation actuelle"]} lines={["sans emploi depuis 4 ans ;", "6 ans d’expérience d’aide-soignante"]} size={15} />
      <Arrow from={[160, 132]} to={[160, 152]} width={2.4} size={8} />
      <Box x={0} y={156} w={320} h={96} tone="red" strong title={["Situation souhaitée"]} lines={["« Je voudrais retravailler auprès", "de personnes âgées, à temps", "partiel. »"]} size={15} />
      <Box x={0} y={268} w={320} h={84} tone="green" align="start" title={["Ressources et freins"]} lines={["+ expérience, motivation", "− lenteur, peur de ne pas tenir le rythme"]} size={15} />
      <Arrow from={[160, 356]} to={[160, 376]} width={2.4} size={8} />
      <Box x={0} y={380} w={320} h={132} tone="blue" title={["Soins proposés"]} lines={["emploi accompagné ;", "remédiation cognitive", "(attention, vitesse) ;", "cumul de l’allocation", "handicap et d’un salaire"]} size={15} />
    </>
  );
}
