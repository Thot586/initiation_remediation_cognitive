import { Card, cardH, Svg, Wire } from "../kit";

/** Chapitre 7 : les trois ensembles de la cognition. */
const NEURO = ["traiter l’information", "", "vitesse de traitement", "attention", "mémoire de travail", "mémoire épisodique", "fonctions exécutives"];
const SOCIALE = ["comprendre les autres", "", "émotions sur les visages", "théorie de l’esprit", "(intentions, croyances)", "style attributionnel", "perception sociale"];

export function LesTroisEnsemblesDeLaCognition() {
  return (
    <Svg
      id="les-trois-ensembles-de-la-cognition"
      h={316}
      title="Les trois ensembles de la cognition"
      narrow={{ h: 2 * H + M + 60, children: <Narrow /> }}
      desc="La neurocognition (vitesse de traitement, attention, mémoire de travail, mémoire épisodique, fonctions exécutives), la cognition sociale (traitement des émotions, théorie de l’esprit, style attributionnel, perception sociale) et la métacognition (connaître et piloter sa propre façon de penser), qui s’applique aux deux autres."
    >
      <Card x={0} y={0} w={332} h={200} tone="fig4" titleSize={22} title={["Neurocognition"]} text={NEURO} top />
      <Card x={348} y={0} w={332} h={200} tone="fig5" titleSize={22} title={["Cognition sociale"]} text={SOCIALE} top />
      <Wire pts={[[166, 238], [166, 203]]} tone="fig2" />
      <Wire pts={[[514, 238], [514, 203]]} tone="fig2" />
      <Card x={0} y={240} w={680} h={76} tone="fig2" variant="plein" titleSize={22} title={["Métacognition"]} text={["connaître et piloter sa propre façon de penser, dans les deux domaines"]} />
    </Svg>
  );
}

/** Téléphone : la métacognition se place entre les deux ensembles qu'elle pilote. */
const H = cardH({ title: ["x"], text: NEURO });
const M = cardH({ title: ["x"], text: ["x", "x", "x"] });

function Narrow() {
  const h = H;
  const m = M;
  return (
    <>
      <Card x={0} y={0} w={296} h={h} tone="fig4" title={["Neurocognition"]} text={NEURO} />
      <Wire pts={[[148, h + 28], [148, h + 3]]} tone="fig2" />
      <Card x={0} y={h + 30} w={296} h={m} tone="fig2" variant="plein" title={["Métacognition"]} text={["connaître et piloter sa façon", "de penser, dans les deux", "domaines"]} />
      <Wire pts={[[148, h + m + 32], [148, h + m + 57]]} tone="fig2" />
      <Card x={0} y={h + m + 60} w={296} h={h} tone="fig5" title={["Cognition sociale"]} text={SOCIALE} />
    </>
  );
}
