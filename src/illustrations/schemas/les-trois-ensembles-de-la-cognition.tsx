import { Arrow, Box, Svg } from "../kit";

/** Chapitre 7 : les trois ensembles de la cognition. */
export function LesTroisEnsemblesDeLaCognition() {
  return (
    <Svg
      id="les-trois-ensembles-de-la-cognition"
      w={560}
      h={330}
      title="Les trois ensembles de la cognition"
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
