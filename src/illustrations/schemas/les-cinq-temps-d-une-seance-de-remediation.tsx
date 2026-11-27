/** Les cinq temps d’une séance de remédiation */
export function LesCinqTempsDUneSeanceDeRemediation() {
  return (
    <svg viewBox="0 0 640 120" role="img" aria-labelledby="sea-t sea-d">
      <title id="sea-t">Les cinq temps d’une séance de remédiation</title>
      <desc id="sea-d">Retour sur la tâche à domicile, 10 minutes ; rappel des objectifs, 5 minutes ; exercices avec stratégies, 30 minutes ; lien avec la vie réelle, 10 minutes ; nouvelle tâche à domicile, 5 minutes.</desc>
      <g strokeWidth="1.8" style={{ stroke: "var(--ink)" }}>
        <rect x="10" y="20" width="103" height="54" style={{ fill: "color-mix(in srgb, var(--t-blue) 22%, var(--surface))" }} />
        <rect x="113" y="20" width="52" height="54" style={{ fill: "color-mix(in srgb, var(--t-yellow) 32%, var(--surface))" }} />
        <rect x="165" y="20" width="310" height="54" style={{ fill: "color-mix(in srgb, var(--t-red) 18%, var(--surface))" }} />
        <rect x="475" y="20" width="103" height="54" style={{ fill: "color-mix(in srgb, var(--t-green) 22%, var(--surface))" }} />
        <rect x="578" y="20" width="52" height="54" style={{ fill: "color-mix(in srgb, var(--t-violet) 22%, var(--surface))" }} />
      </g>
      <g className="svg-text" fontSize="12" textAnchor="middle" fontWeight="700">
        <text x="61" y="44">Retour sur</text>
        <text x="61" y="60">la tâche</text>
        <text x="139" y="52">Objectifs</text>
        <text x="320" y="44">Exercices, stratégies,</text>
        <text x="320" y="60">verbalisation</text>
        <text x="526" y="44">Lien avec</text>
        <text x="526" y="60">la vie réelle</text>
        <text x="604" y="44">Nouvelle</text>
        <text x="604" y="60">tâche</text>
      </g>
      <g className="svg-text" fontSize="11" textAnchor="middle" style={{ fill: "var(--ink-2)" }}>
        <text x="61" y="96">10 min</text>
        <text x="139" y="96">5 min</text>
        <text x="320" y="96">30 min</text>
        <text x="526" y="96">10 min</text>
        <text x="604" y="96">5 min</text>
      </g>
    </svg>
  );
}
