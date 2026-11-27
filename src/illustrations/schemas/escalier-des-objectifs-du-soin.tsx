/** L’escalier des objectifs du soin */
export function EscalierDesObjectifsDuSoin() {
  return (
    <svg viewBox="0 0 640 270" role="img" aria-labelledby="esc-t esc-d">
      <title id="esc-t">L’escalier des objectifs du soin</title>
      <desc id="esc-d">Cinq marches montantes : réduire les symptômes, prévenir les rechutes, gagner en autonomie, s’insérer socialement, se rétablir en menant une vie choisie.</desc>
      <g strokeWidth="2" style={{ stroke: "var(--ink)" }}>
        <rect x="12" y="200" width="118" height="56" style={{ fill: "color-mix(in srgb, var(--t-blue) 24%, var(--surface))" }} />
        <rect x="136" y="160" width="118" height="96" style={{ fill: "color-mix(in srgb, var(--t-yellow) 34%, var(--surface))" }} />
        <rect x="260" y="120" width="118" height="136" style={{ fill: "color-mix(in srgb, var(--t-red) 22%, var(--surface))" }} />
        <rect x="384" y="80" width="118" height="176" style={{ fill: "color-mix(in srgb, var(--t-green) 24%, var(--surface))" }} />
        <rect x="508" y="40" width="118" height="216" style={{ fill: "color-mix(in srgb, var(--t-violet) 24%, var(--surface))" }} />
      </g>
      <g className="svg-text" fontSize="14" fontWeight="700" textAnchor="middle">
        <text x="71" y="222">Réduire</text>
        <text x="71" y="240">les symptômes</text>
        <text x="195" y="182">Prévenir</text>
        <text x="195" y="200">les rechutes</text>
        <text x="319" y="142">Gagner</text>
        <text x="319" y="160">en autonomie</text>
        <text x="443" y="102">S’insérer</text>
        <text x="443" y="120">socialement</text>
        <text x="567" y="62">Se rétablir :</text>
        <text x="567" y="80">une vie choisie</text>
      </g>
      <g className="svg-text" fontSize="12" textAnchor="middle" style={{ fill: "var(--ink-2)" }}>
        <text x="71" y="194">asile, médicaments</text>
        <text x="195" y="154">secteur, suivi</text>
        <text x="319" y="114">réadaptation</text>
        <text x="443" y="74">réhabilitation</text>
        <text x="567" y="30">rétablissement</text>
      </g>
    </svg>
  );
}
