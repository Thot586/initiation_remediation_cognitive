import { Arrow, Box, Label, Svg } from "../kit";

/** Chapitre 5 : le modèle de la Classification internationale du fonctionnement (CIF), avec un exemple par case. */
const MID = [
  { x: 6, title: ["Fonctions", "du corps"], lines: ["ex. attention, mémoire"], tone: "blue" as const },
  { x: 195, title: ["Activités"], lines: ["ex. préparer un repas"], tone: "yellow" as const },
  { x: 384, title: ["Participation"], lines: ["ex. travailler,", "voir des amis"], tone: "green" as const }
];
const MW = 170;
const RAIL = 222;

export function LeModeleDeLaClassificationInternationaleDuFonctionnement() {
  return (
    <Svg
      id="le-modele-de-la-classification-internationale-du-fonctionnement"
      w={560}
      h={352}
      title="Le modèle de la Classification internationale du fonctionnement (CIF)"
      narrow={{ h: 500, children: <Narrow /> }}
      desc="En haut, le problème de santé. Au milieu, trois niveaux qui interagissent : les fonctions du corps (par exemple l’attention et la mémoire), les activités (par exemple préparer un repas) et la participation (par exemple travailler, voir des amis). En bas, le contexte : les facteurs environnementaux (transports, regard des autres, aides) et les facteurs personnels (âge, histoire, motivation). Toutes les flèches vont dans les deux sens."
    >
      <Box x={170} y={6} w={220} h={62} tone="red" title={["Problème de santé"]} lines={["trouble, maladie"]} size={16} />
      {MID.map((m) => (
        <Arrow key={m.x} from={[280, 72]} to={[m.x + MW / 2, 112]} both width={2} size={8} />
      ))}
      {MID.map((m) => (
        <Box key={m.title[0]} x={m.x} y={116} w={MW} h={78} tone={m.tone} title={m.title} lines={m.lines} size={16} />
      ))}
      <Arrow from={[179, 155]} to={[192, 155]} both width={2} size={7} />
      <Arrow from={[368, 155]} to={[381, 155]} both width={2} size={7} />
      {/* le contexte agit sur les trois niveaux, et réciproquement */}
      <line x1={MID[0].x + MW / 2} y1={RAIL} x2={MID[2].x + MW / 2} y2={RAIL} className="fig-line" strokeWidth={2} />
      {MID.map((m) => (
        <Arrow key={`r${m.x}`} from={[m.x + MW / 2, RAIL]} to={[m.x + MW / 2, 198]} width={2} size={7} />
      ))}
      <Arrow from={[150, 248]} to={[150, RAIL]} width={2} size={7} />
      <Arrow from={[410, 248]} to={[410, RAIL]} width={2} size={7} />
      <Box x={20} y={252} w={260} h={70} tone="violet" title={["Facteurs environnementaux"]} lines={["ex. transports, regard", "des autres, aides"]} size={15} />
      <Box x={290} y={252} w={250} h={70} tone="blue" title={["Facteurs personnels"]} lines={["ex. âge, histoire, motivation"]} size={15} />
      <Label x={280} y={344} size={13} muted italic>
        Tout interagit, dans les deux sens.
      </Label>
    </Svg>
  );
}

/** Téléphone : les trois niveaux s'empilent sous le problème de santé, le contexte en dessous. */
function Narrow() {
  const levels = [
    { title: "Fonctions du corps", line: "ex. attention, mémoire", tone: "blue" as const },
    { title: "Activités", line: "ex. préparer un repas", tone: "yellow" as const },
    { title: "Participation", line: "ex. travailler, voir des amis", tone: "green" as const }
  ];
  return (
    <>
      <Box x={40} y={4} w={240} h={58} tone="red" title={["Problème de santé"]} lines={["trouble, maladie"]} size={15} />
      {levels.map((l, i) => {
        const y = 88 + i * 84;
        return (
          <g key={l.title}>
            <Arrow from={[160, y - 22]} to={[160, y - 4]} both width={2} size={7} />
            <Box x={0} y={y} w={320} h={62} tone={l.tone} title={[l.title]} lines={[l.line]} size={15} />
          </g>
        );
      })}
      <Arrow from={[80, 366]} to={[80, 342]} both width={2} size={7} />
      <Arrow from={[240, 366]} to={[240, 342]} both width={2} size={7} />
      <Box x={0} y={370} w={154} h={86} tone="violet" title={["Facteurs", "environnementaux"]} lines={["transports, regard", "des autres, aides"]} size={15} />
      <Box x={166} y={370} w={154} h={86} tone="blue" title={["Facteurs", "personnels"]} lines={["âge, histoire,", "motivation"]} size={15} />
      <Label x={160} y={484} size={13} muted italic>
        Tout interagit, dans les deux sens.
      </Label>
    </>
  );
}
