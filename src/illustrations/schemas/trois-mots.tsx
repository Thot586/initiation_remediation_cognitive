import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 1 : réhabilitation, réadaptation, rétablissement. */
export function TroisMots() {
  return (
    <Svg id="trois-mots" h={300} narrow={{ h: 556, children: <Narrow /> }} title="Trois mots proches, deux points de vue" desc="Du côté des soignants et des services : la réhabilitation psychosociale, et la réadaptation, terme plus ancien. Du côté de la personne : le rétablissement, processus personnel. La réhabilitation est un moyen au service du rétablissement.">
      <Txt x={0} y={18} anchor="start" bold muted>
        Point de vue des soignants
      </Txt>
      <Txt x={436} y={18} anchor="start" bold muted>
        Point de vue de la personne
      </Txt>
      <Card x={0} y={34} w={284} h={130} tone="fig1" titleSize={22} title={["Réhabilitation", "psychosociale"]} text={["soins et accompagnements,", "outils dont l’effet est étudié"]} />
      <Card x={0} y={180} w={284} h={120} variant="tirets" title={["Réadaptation"]} text={["terme plus ancien : entraîner", "la personne à s’adapter", "à son environnement"]} />
      <Card x={436} y={34} w={244} h={266} tone="fig1" variant="plein" titleSize={22} title={["Rétablissement"]} text={["", "processus personnel,", "vécu de l’intérieur :", "reprendre le pouvoir", "sur sa vie et lui", "donner un sens,", "avec ou sans", "symptômes"]} />
      <Wire pts={[[288, 99], [433, 99]]} />
      <Txt x={360} y={124} bold lines={["un moyen", "au service"]} />
    </Svg>
  );
}

/** Téléphone : le point de vue des soignants, puis celui de la personne. */
function Narrow() {
  const a = cardH({ title: ["x"], text: ["x", "x", "x"] });
  const b = cardH({ title: ["x", "x"], text: ["x", "x"] });
  const y = 30 + a + 12;
  return (
    <>
      <Txt x={0} y={18} bold anchor="start" muted>
        Point de vue des soignants
      </Txt>
      <Card x={0} y={30} w={296} variant="tirets" title={["Réadaptation"]} text={["terme plus ancien : entraîner", "la personne à s’adapter", "à son environnement"]} />
      <Card x={0} y={y} w={296} tone="fig1" title={["Réhabilitation", "psychosociale"]} text={["soins et accompagnements,", "outils dont l’effet est étudié"]} />
      <Wire pts={[[30, y + b + 2], [30, y + b + 62]]} />
      <Txt x={50} y={y + b + 28} bold anchor="start" lines={["un moyen au service", "du rétablissement"]} />
      <Txt x={0} y={y + b + 86} bold anchor="start" muted>
        Point de vue de la personne
      </Txt>
      <Card x={0} y={y + b + 98} w={296} tone="fig1" variant="plein" title={["Rétablissement"]} text={["processus personnel, vécu", "de l’intérieur : reprendre", "le pouvoir sur sa vie et", "lui donner un sens, avec", "ou sans symptômes"]} />
    </>
  );
}
