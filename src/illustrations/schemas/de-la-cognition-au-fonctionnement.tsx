/** De la cognition au fonctionnement */
export function DeLaCognitionAuFonctionnement() {
  return (
    <svg viewBox="0 0 640 200" role="img" aria-labelledby="pont-t pont-d">
      <title id="pont-t">De la cognition au fonctionnement</title>
      <desc id="pont-d">La neurocognition influence la cognition sociale ; toutes deux influencent le fonctionnement dans la vie réelle, en interaction avec la motivation, les symptômes négatifs et l’environnement.</desc>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" style={{ fill: "var(--ink)" }} />
        </marker>
      </defs>
      <g strokeWidth="1.8" style={{ stroke: "var(--ink)" }}>
        <rect x="12" y="70" width="150" height="56" rx="28" style={{ fill: "color-mix(in srgb, var(--t-blue) 20%, var(--surface))" }} />
        <rect x="232" y="70" width="160" height="56" rx="28" style={{ fill: "color-mix(in srgb, var(--t-red) 18%, var(--surface))" }} />
        <rect x="462" y="62" width="166" height="72" rx="8" style={{ fill: "color-mix(in srgb, var(--t-green) 22%, var(--surface))" }} />
        <rect x="232" y="150" width="160" height="40" rx="6" style={{ fill: "var(--wash)" }} />
        <rect x="232" y="8" width="160" height="40" rx="6" style={{ fill: "var(--wash)" }} />
      </g>
      <g strokeWidth="1.8" fill="none" markerEnd="url(#arr)" style={{ stroke: "var(--ink)" }}>
        <path d="M162 98 H228" />
        <path d="M392 98 H458" />
        <path d="M120 126 C200 200 420 200 500 136" />
        <path d="M392 170 C430 170 470 160 500 136" />
        <path d="M392 28 C430 28 470 40 500 62" />
      </g>
      <g className="svg-text" fontSize="13" fontWeight="700" textAnchor="middle">
        <text x="87" y="102">Neurocognition</text>
        <text x="312" y="102">Cognition sociale</text>
        <text x="545" y="94">Fonctionnement</text>
        <text x="545" y="112">dans la vie réelle</text>
      </g>
      <g className="svg-text" fontSize="12" textAnchor="middle">
        <text x="312" y="175">Motivation, symptômes négatifs</text>
        <text x="312" y="33">Environnement, soutien</text>
      </g>
    </svg>
  );
}
