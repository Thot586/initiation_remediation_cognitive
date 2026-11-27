/** Le modèle de la classification internationale du fonctionnement */
export function LeModeleDeLaClassificationInternationaleDuFonctionnement() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="cif-t cif-d">
      <title id="cif-t">Le modèle de la classification internationale du fonctionnement</title>
      <desc id="cif-d">Le problème de santé interagit avec trois niveaux, fonctions organiques, activités et participation, eux-mêmes en interaction avec les facteurs environnementaux et personnels.</desc>
      <g strokeWidth="1.8" style={{ stroke: "var(--ink)" }}>
        <rect x="220" y="12" width="200" height="46" rx="6" style={{ fill: "var(--wash)" }} />
        <rect x="20" y="118" width="180" height="56" rx="6" style={{ fill: "color-mix(in srgb, var(--t-blue) 18%, var(--surface))" }} />
        <rect x="230" y="118" width="180" height="56" rx="6" style={{ fill: "color-mix(in srgb, var(--t-yellow) 26%, var(--surface))" }} />
        <rect x="440" y="118" width="180" height="56" rx="6" style={{ fill: "color-mix(in srgb, var(--t-green) 20%, var(--surface))" }} />
        <rect x="80" y="232" width="210" height="50" rx="6" style={{ fill: "color-mix(in srgb, var(--t-violet) 18%, var(--surface))" }} />
        <rect x="350" y="232" width="210" height="50" rx="6" style={{ fill: "color-mix(in srgb, var(--t-red) 16%, var(--surface))" }} />
      </g>
      <g strokeWidth="1.6" fill="none" style={{ stroke: "var(--ink-2)" }}>
        <path d="M320 58 V118" />
        <path d="M200 146 H230" />
        <path d="M410 146 H440" />
        <path d="M320 58 L110 118" />
        <path d="M320 58 L530 118" />
        <path d="M110 174 L185 232" />
        <path d="M320 174 L185 232" />
        <path d="M530 174 L185 232" />
        <path d="M110 174 L455 232" />
        <path d="M320 174 L455 232" />
        <path d="M530 174 L455 232" />
      </g>
      <g className="svg-text" fontSize="14" fontWeight="700" textAnchor="middle">
        <text x="320" y="40">Problème de santé</text>
        <text x="110" y="142">Fonctions</text>
        <text x="110" y="160">organiques</text>
        <text x="320" y="151">Activités</text>
        <text x="530" y="151">Participation</text>
        <text x="185" y="262">Facteurs environnementaux</text>
        <text x="455" y="262">Facteurs personnels</text>
      </g>
    </svg>
  );
}
