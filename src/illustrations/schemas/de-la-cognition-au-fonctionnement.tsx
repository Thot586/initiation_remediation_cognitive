import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 5 : un modèle simplifié du lien entre cognition et fonctionnement. */
export function DeLaCognitionAuFonctionnement() {
  return (
    <Svg
      id="de-la-cognition-au-fonctionnement"
      h={392}
      title="De la cognition au fonctionnement"
      narrow={{ h: 560, children: <Narrow /> }}
      desc="La neurocognition (attention, mémoire, vitesse) agit sur le fonctionnement dans la vie réelle, directement et à travers la cognition sociale (comprendre les émotions et les intentions). La motivation et les symptômes négatifs, l’environnement et le soutien modulent ces liens."
    >
      <Txt x={0} y={32} anchor="start" muted italic lines={["en pointillé :", "ce qui module"]} />
      <Card x={222} y={0} w={230} variant="tirets" title={["Motivation,"]} text={["symptômes négatifs"]} />
      <Card x={0} y={110} w={190} h={132} tone="fig4" title={["Neurocognition"]} text={["attention, mémoire,", "vitesse"]} />
      <Card x={232} y={110} w={190} h={132} tone="fig5" title={["Cognition", "sociale"]} text={["émotions,", "intentions"]} />
      <Card x={464} y={110} w={216} h={132} tone="fig1" variant="plein" title={["Fonctionnement", "dans la vie réelle"]} text={["travail, logement,", "relations"]} />
      <Wire pts={[[192, 176], [230, 176]]} />
      <Wire pts={[[424, 176], [462, 176]]} />
      {/* effet direct, sous la cognition sociale */}
      <Wire pts={[[95, 244], [95, 282], [520, 282], [520, 245]]} />
      <Txt x={322} y={274} bold muted>
        effet direct
      </Txt>
      {/* ce qui module */}
      <Wire pts={[[454, 37], [624, 37], [624, 107]]} dashed />
      <Wire pts={[[472, 351], [624, 351], [624, 245]]} dashed />
      <Card x={206} y={314} w={264} variant="tirets" title={["Environnement,"]} text={["soutien, aménagements"]} />
    </Svg>
  );
}

/** Téléphone : la chaîne se lit de haut en bas ; l'effet direct passe à droite, ce qui module est en bas. */
function Narrow() {
  const a = cardH({ title: ["x"], text: ["x", "x"] });
  const b = cardH({ title: ["x"], text: ["x"] });
  const c = cardH({ title: ["x", "x"], text: ["x", "x"] });
  const s = a + 26;
  const f = s + b + 26;
  const m = f + c + 40;
  return (
    <>
      <Card x={0} y={0} w={206} tone="fig4" title={["Neurocognition"]} text={["attention, mémoire,", "vitesse"]} />
      <Card x={0} y={s} w={206} tone="fig5" title={["Cognition sociale"]} text={["émotions, intentions"]} />
      <Card x={0} y={f} w={206} tone="fig1" variant="plein" title={["Fonctionnement", "dans la vie réelle"]} text={["travail, logement,", "relations"]} />
      <Wire pts={[[103, a + 2], [103, s - 2]]} />
      <Wire pts={[[103, s + b + 2], [103, f - 2]]} />
      <Wire pts={[[208, a / 2], [226, a / 2], [226, f + c / 2], [209, f + c / 2]]} />
      <Txt x={232} y={s + b / 2 - 6} anchor="start" bold muted lines={["effet", "direct"]} />
      <Wire pts={[[60, m - 2], [60, f + c + 3]]} dashed />
      <Wire pts={[[170, m - 2], [170, f + c + 3]]} dashed />
      <Card x={0} y={m} w={128} h={a} variant="tirets" title={["Motivation,"]} text={["symptômes", "négatifs"]} />
      <Card x={136} y={m} w={160} h={a} variant="tirets" title={["Environnement,"]} text={["soutien,", "aménagements"]} />
      <Txt x={148} y={m + a + 28} muted italic>
        en pointillé : ce qui module
      </Txt>
    </>
  );
}
