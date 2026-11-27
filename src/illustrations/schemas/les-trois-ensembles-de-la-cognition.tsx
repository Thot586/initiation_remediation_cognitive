/** Les trois ensembles de la cognition */
export function LesTroisEnsemblesDeLaCognition() {
  return (
    <svg viewBox="0 0 640 250" role="img" aria-labelledby="cog-t cog-d">
      <title id="cog-t">Les trois ensembles de la cognition</title>
      <desc id="cog-d">La neurocognition (vitesse, attention, mémoire de travail, mémoire épisodique, fonctions exécutives), la cognition sociale (émotions, théorie de l’esprit, style attributionnel, perception sociale) et la métacognition (connaissance et contrôle de son propre fonctionnement), qui s’applique aux deux autres.</desc>
      <g strokeWidth="1.8" style={{ stroke: "var(--ink)" }}>
        <rect x="12" y="12" width="290" height="186" rx="10" style={{ fill: "color-mix(in srgb, var(--t-blue) 12%, var(--surface))" }} />
        <rect x="338" y="12" width="290" height="186" rx="10" style={{ fill: "color-mix(in srgb, var(--t-red) 12%, var(--surface))" }} />
        <rect x="12" y="210" width="616" height="32" rx="16" style={{ fill: "color-mix(in srgb, var(--t-violet) 16%, var(--surface))" }} />
      </g>
      <g className="svg-text" fontWeight="700" fontSize="15">
        <text x="30" y="40">Neurocognition</text>
        <text x="356" y="40">Cognition sociale</text>
      </g>
      <g className="svg-text" fontSize="13">
        <text x="30" y="72">Vitesse de traitement</text>
        <text x="30" y="96">Attention</text>
        <text x="30" y="120">Mémoire de travail</text>
        <text x="30" y="144">Mémoire épisodique</text>
        <text x="30" y="168">Fonctions exécutives</text>
        <text x="356" y="72">Traitement des émotions</text>
        <text x="356" y="96">Théorie de l’esprit</text>
        <text x="356" y="120">Style attributionnel</text>
        <text x="356" y="144">Perception et connaissances</text>
        <text x="356" y="162">sociales</text>
      </g>
      <text x="320" y="231" textAnchor="middle" className="svg-text" fontSize="13" fontWeight="700">Métacognition : connaître et piloter sa propre façon de penser</text>
    </svg>
  );
}
