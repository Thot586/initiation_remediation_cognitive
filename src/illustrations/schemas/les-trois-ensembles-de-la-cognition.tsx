import { Arrow, Box, Svg, boxH } from "../kit";

/** Chapitre 7 : les trois ensembles de la cognition. */
export function LesTroisEnsemblesDeLaCognition() {
  return (
    <Svg
      id="les-trois-ensembles-de-la-cognition"
      w={560}
      h={330}
      title="Les trois ensembles de la cognition"
      narrow={{ h: 560, children: <Narrow /> }}
      desc="La neurocognition (vitesse de traitement, attention, mémoire de travail, mémoire épisodique, fonctions exécutives), la cognition sociale (traitement des émotions, théorie de l’esprit, style attributionnel, perception sociale) et la métacognition (connaître et piloter sa propre façon de penser), qui s’applique aux deux autres."
    >
      <Box
        x={6}
        y={6}
        w={268}
        h={214}
        tone="blue"
        align="start"
        title={["Neurocognition"]}
        lines={["traiter l’information", "", "vitesse de traitement", "attention", "mémoire de travail", "mémoire épisodique", "fonctions exécutives"]}
        size={17}
      />
      <Box
        x={286}
        y={6}
        w={268}
        h={214}
        tone="red"
        align="start"
        title={["Cognition sociale"]}
        lines={["comprendre les autres", "", "émotions sur les visages", "théorie de l’esprit", "(intentions, croyances)", "style attributionnel", "perception sociale"]}
        size={17}
      />
      <Arrow from={[140, 254]} to={[140, 226]} tone="violet" width={2.4} size={8} />
      <Arrow from={[420, 254]} to={[420, 226]} tone="violet" width={2.4} size={8} />
      <Box x={6} y={258} w={548} h={64} tone="violet" strong title={["Métacognition"]} lines={["connaître et piloter sa propre façon de penser, dans les deux domaines"]} size={16} />
    </Svg>
  );
}

/** Téléphone : la métacognition se place entre les deux ensembles qu'elle pilote. */
function Narrow() {
  const h = boxH(1, 7);
  const m = boxH(1, 3);
  return (
    <>
      <Box x={0} y={0} w={320} h={h} tone="blue" align="start" title={["Neurocognition"]} lines={["traiter l’information", "", "vitesse de traitement", "attention", "mémoire de travail", "mémoire épisodique", "fonctions exécutives"]} />
      <Arrow from={[160, h + 24]} to={[160, h + 4]} tone="violet" width={2.4} size={8} />
      <Box x={0} y={h + 28} w={320} h={m} tone="violet" strong title={["Métacognition"]} lines={["connaître et piloter sa façon", "de penser, dans les deux", "domaines"]} />
      <Arrow from={[160, h + m + 32]} to={[160, h + m + 52]} tone="violet" width={2.4} size={8} />
      <Box x={0} y={h + m + 56} w={320} h={h} tone="red" align="start" title={["Cognition sociale"]} lines={["comprendre les autres", "", "émotions sur les visages", "théorie de l’esprit", "(intentions, croyances)", "style attributionnel", "perception sociale"]} />
    </>
  );
}
