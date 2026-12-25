import { Arrow, Box, Label, Svg, boxH } from "../kit";

/** Chapitre 5 : un modèle simplifié du lien entre cognition et fonctionnement. */
export function DeLaCognitionAuFonctionnement() {
  return (
    <Svg
      id="de-la-cognition-au-fonctionnement"
      w={560}
      h={318}
      title="De la cognition au fonctionnement"
      narrow={{ h: 480, children: <Narrow /> }}
      desc="La neurocognition (attention, mémoire, vitesse) agit sur le fonctionnement dans la vie réelle, directement et à travers la cognition sociale (comprendre les émotions et les intentions). La motivation et les symptômes négatifs, l’environnement et le soutien modulent ces liens."
    >
      <Box x={170} y={8} w={220} h={56} tone="plain" dashed title={["Motivation,"]} lines={["symptômes négatifs"]} size={15} />
      <Box x={6} y={108} w={154} h={78} tone="blue" title={["Neurocognition"]} lines={["attention, mémoire,", "vitesse"]} size={15} r={22} />
      <Box x={196} y={108} w={164} h={78} tone="red" title={["Cognition", "sociale"]} lines={["émotions, intentions"]} size={15} r={22} />
      <Box x={396} y={98} w={158} h={98} tone="green" strong title={["Fonctionnement", "dans la vie réelle"]} lines={["travail, logement,", "relations"]} size={15} />
      <Arrow from={[162, 147]} to={[192, 147]} width={2.6} size={8} />
      <Arrow from={[362, 147]} to={[392, 147]} width={2.6} size={8} />
      {/* effet direct, sous la cognition sociale */}
      <Arrow from={[84, 190]} to={[440, 200]} bend={64} width={2.6} />
      <Label x={262} y={248} size={13} weight={700} muted>
        effet direct
      </Label>
      {/* ce qui module */}
      <Arrow from={[392, 40]} to={[466, 94]} bend={-14} width={2} dashed />
      <Arrow from={[392, 284]} to={[466, 200]} bend={14} width={2} dashed />
      <Box x={170} y={258} w={220} h={52} tone="plain" dashed title={["Environnement,"]} lines={["soutien, aménagements"]} size={15} />
      <Label x={6} y={36} size={12.5} anchor="start" muted italic lines={["en pointillé :", "ce qui module"]} />
    </Svg>
  );
}

/** Téléphone : la chaîne se lit de haut en bas ; l'effet direct passe à droite, ce qui module est en bas. */
function Narrow() {
  return (
    <>
      <Box x={0} y={4} w={214} h={boxH(1, 2)} tone="blue" title={["Neurocognition"]} lines={["attention, mémoire,", "vitesse"]} r={22} />
      <Arrow from={[107, 92]} to={[107, 112]} width={2.6} size={8} />
      <Box x={0} y={116} w={214} h={boxH(1, 1)} tone="red" title={["Cognition sociale"]} lines={["émotions, intentions"]} r={22} />
      <Arrow from={[107, 182]} to={[107, 202]} width={2.6} size={8} />
      <Box x={0} y={206} w={214} h={boxH(2, 2)} tone="green" strong title={["Fonctionnement", "dans la vie réelle"]} lines={["travail, logement,", "relations"]} />
      <Arrow from={[218, 46]} to={[218, 260]} bend={-64} width={2.6} />
      <Label x={286} y={146} weight={700} muted lines={["effet", "direct"]} />
      <Arrow from={[75, 354]} to={[75, 318]} width={2} dashed />
      <Arrow from={[238, 354]} to={[190, 318]} bend={-10} width={2} dashed />
      <Box x={0} y={358} w={150} h={boxH(1, 2)} tone="plain" dashed title={["Motivation,"]} lines={["symptômes", "négatifs"]} />
      <Box x={156} y={358} w={164} h={boxH(1, 2)} tone="plain" dashed title={["Environnement,"]} lines={["soutien,", "aménagements"]} />
      <Label x={160} y={470} muted italic>
        en pointillé : ce qui module
      </Label>
    </>
  );
}
