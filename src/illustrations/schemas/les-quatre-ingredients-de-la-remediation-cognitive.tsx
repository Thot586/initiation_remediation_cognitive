/** Les quatre ingrédients de la remédiation cognitive */
export function LesQuatreIngredientsDeLaRemediationCognitive() {
  return (
    <svg viewBox="0 0 640 220" role="img" aria-labelledby="ing-t ing-d">
      <title id="ing-t">Les quatre ingrédients de la remédiation cognitive</title>
      <desc id="ing-d">Autour des objectifs de la personne : le thérapeute, les exercices cognitifs, les stratégies et le transfert.</desc>
      <g strokeWidth="1.8" style={{ stroke: "var(--ink)" }}>
        <circle cx="320" cy="110" r="58" style={{ fill: "var(--surface)" }} />
        <rect x="20" y="22" width="210" height="64" rx="8" style={{ fill: "color-mix(in srgb, var(--t-blue) 18%, var(--surface))" }} />
        <rect x="410" y="22" width="210" height="64" rx="8" style={{ fill: "color-mix(in srgb, var(--t-yellow) 28%, var(--surface))" }} />
        <rect x="20" y="134" width="210" height="64" rx="8" style={{ fill: "color-mix(in srgb, var(--t-red) 18%, var(--surface))" }} />
        <rect x="410" y="134" width="210" height="64" rx="8" style={{ fill: "color-mix(in srgb, var(--t-green) 20%, var(--surface))" }} />
      </g>
      <g strokeWidth="1.6" style={{ stroke: "var(--ink-2)" }}>
        <path d="M230 60 L268 84" />
        <path d="M410 60 L372 84" />
        <path d="M230 160 L268 136" />
        <path d="M410 160 L372 136" />
      </g>
      <g className="svg-text" textAnchor="middle">
        <text x="320" y="106" fontSize="14" fontWeight="700">Objectifs</text>
        <text x="320" y="124" fontSize="14" fontWeight="700">de la personne</text>
        <text x="125" y="50" fontSize="14" fontWeight="700">Un thérapeute</text>
        <text x="125" y="70" fontSize="12">formé, actif, qui questionne</text>
        <text x="515" y="50" fontSize="14" fontWeight="700">Des exercices</text>
        <text x="515" y="70" fontSize="12">répétés, gradués</text>
        <text x="125" y="162" fontSize="14" fontWeight="700">Des stratégies</text>
        <text x="125" y="182" fontSize="12">explicites, réutilisables</text>
        <text x="515" y="162" fontSize="14" fontWeight="700">Le transfert</text>
        <text x="515" y="182" fontSize="12">vers la vie réelle</text>
      </g>
    </svg>
  );
}
