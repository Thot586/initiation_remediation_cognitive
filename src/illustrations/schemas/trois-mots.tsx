import { Arrow, Box, Label, Svg } from "../kit";

/** Chapitre 1 : réhabilitation, réadaptation, rétablissement. */
export function TroisMots() {
  return (
    <Svg id="trois-mots" w={560} h={316} narrow={{ h: 452, children: <Narrow /> }} title="Trois mots proches, deux points de vue" desc="Du côté des soignants et des services : la réhabilitation psychosociale, et la réadaptation, terme plus ancien. Du côté de la personne : le rétablissement, processus personnel. La réhabilitation est un moyen au service du rétablissement.">
      <Label x={135} y={24} size={15} weight={700} muted>
        Point de vue des soignants
      </Label>
      <Label x={448} y={24} size={15} weight={700} muted>
        Point de vue de la personne
      </Label>
      <Box x={10} y={42} w={250} h={112} tone="blue" strong title={["Réhabilitation", "psychosociale"]} lines={["soins et accompagnements,", "outils dont l’effet est étudié"]} size={17} />
      <Box x={10} y={190} w={250} h={106} dashed title={["Réadaptation"]} lines={["terme plus ancien : entraîner", "la personne à s’adapter", "à son environnement"]} size={16} />
      <Box x={346} y={42} w={204} h={254} tone="green" strong title={["Rétablissement"]} lines={["processus personnel,", "vécu de l’intérieur :", "reprendre le pouvoir", "sur sa vie et lui", "donner un sens,", "avec ou sans", "symptômes"]} size={17} />
      <Arrow from={[264, 98]} to={[340, 98]} width={2.6} />
      <Label x={302} y={124} size={14} weight={700} lines={["un moyen", "au service"]} />
    </Svg>
  );
}

/** Téléphone : le point de vue des soignants, puis celui de la personne. */
function Narrow() {
  return (
    <>
      <Label x={0} y={16} size={14} weight={700} anchor="start" muted>
        Point de vue des soignants
      </Label>
      <Box x={0} y={26} w={320} h={88} tone="blue" strong title={["Réhabilitation psychosociale"]} lines={["soins et accompagnements,", "outils dont l’effet est étudié"]} size={16} />
      <Box x={0} y={126} w={320} h={92} dashed title={["Réadaptation"]} lines={["terme plus ancien : entraîner", "la personne à s’adapter", "à son environnement"]} size={15} />
      <Arrow from={[40, 226]} to={[40, 282]} width={2.6} />
      <Label x={58} y={258} size={14} weight={700} anchor="start" lines={["un moyen au service", "du rétablissement"]} />
      <Label x={0} y={300} size={14} weight={700} anchor="start" muted>
        Point de vue de la personne
      </Label>
      <Box x={0} y={310} w={320} h={136} tone="green" strong title={["Rétablissement"]} lines={["processus personnel, vécu de", "l’intérieur : reprendre le pouvoir", "sur sa vie et lui donner un sens,", "avec ou sans symptômes"]} size={16} />
    </>
  );
}
