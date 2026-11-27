import { Box, Label, Svg } from "../kit";

/** Chapitre 8 : trois façons d'agir sur une difficulté cognitive, avec un exemple pour la mémoire. */
export function RestaurerCompenserAmenager() {
  return (
    <Svg id="restaurer-compenser-amenager" w={560} h={300} title="Restaurer, compenser, aménager" desc="Restaurer : entraîner la fonction, par exemple catégoriser une liste pour mieux la retenir. Compenser : contourner la difficulté avec des aides externes, par exemple agenda et alarmes. Aménager : modifier l’environnement, par exemple toujours poser ses clés au même endroit.">
      {/* pictogrammes */}
      <g className="fig-stroke fig-green" strokeWidth={4}>
        <path d="M58 98 v-20 M78 98 v-34 M98 98 v-48 M118 98 v-62" />
      </g>
      <g className="fig-stroke fig-blue" strokeWidth={3.2}>
        <rect x={238} y={40} width={84} height={62} rx={8} />
        <path d="M238 58 h84 M256 32 v14 M304 32 v14 M252 72 h12 M274 72 h12 M296 72 h12 M252 86 h12 M274 86 h12" />
      </g>
      <g className="fig-stroke fig-violet" strokeWidth={3.2}>
        <path d="M410 70 l40 -32 l40 32 v34 h-80z" />
        <path d="M442 104 v-22 h16 v22" />
        <circle cx={500} cy={52} r={8} />
        <path d="M506 58 l14 14 M514 66 l-5 5" />
      </g>
      <Box x={10} y={120} w={170} h={164} tone="green" title={["Restaurer"]} lines={["entraîner la fonction,", "stratégies internes", "", "catégoriser une liste", "pour mieux la retenir"]} size={16} />
      <Box x={195} y={120} w={170} h={164} tone="blue" title={["Compenser"]} lines={["aides externes,", "fonctions préservées", "", "agenda, alarmes,", "photos, listes"]} size={16} />
      <Box x={380} y={120} w={170} h={164} tone="violet" title={["Aménager"]} lines={["réduire la charge", "de l’environnement", "", "poser ses clés", "au même endroit"]} size={16} />
      <Label x={280} y={298} size={13} muted italic>
        Les trois se combinent souvent.
      </Label>
    </Svg>
  );
}
