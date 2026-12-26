import { Card, cardH, Svg, Txt, type Tone } from "../kit";

/* Pictogrammes, centrés sur (0, 0) : barres qui montent, agenda, maison avec une clé. */
const ICONS = [
  <path key="r" d="M-30 24 V8 M-10 24 V-6 M10 24 V-18 M30 24 V-30 M-40 25 H40" />,
  <g key="c">
    <rect x={-32} y={-22} width={64} height={48} rx={6} />
    <path d="M-32 -7 H32 M-18 -29 V-16 M18 -29 V-16 M-20 6 h8 M-4 6 h8 M12 6 h8 M-20 16 h8 M-4 16 h8" />
  </g>,
  <g key="a">
    <path d="M-40 -4 L-12 -28 L16 -4 M-34 -9 V26 H10 V-9 M-18 26 V8 h12 V26" />
    <circle cx={30} cy={-4} r={8} />
    <path d="M30 4 V26 M30 18 h7 M30 25 h7" />
  </g>
];

const Icon = ({ i, x, y, tone, small }: { i: number; x: number; y: number; tone: Tone; small?: boolean }) => (
  <g transform={`translate(${x} ${y})${small ? " scale(0.6)" : ""}`} className={`f-picto ton-${tone}`}>
    {ICONS[i]}
  </g>
);

const FACONS: { tone: Tone; title: string; text: string[]; narrow: string[] }[] = [
  { tone: "fig1", title: "Restaurer", text: ["entraîner la fonction,", "stratégies internes", "", "catégoriser une liste", "pour mieux la retenir"], narrow: ["entraîner la fonction,", "stratégies internes", "ex. catégoriser une liste", "pour mieux la retenir"] },
  { tone: "fig4", title: "Compenser", text: ["aides externes,", "fonctions préservées", "", "agenda, alarmes,", "photos, listes"], narrow: ["aides externes,", "fonctions préservées", "ex. agenda, alarmes,", "photos, listes"] },
  { tone: "fig5", title: "Aménager", text: ["réduire la charge", "de l’environnement", "", "poser ses clés", "au même endroit"], narrow: ["réduire la charge", "de l’environnement", "ex. poser ses clés", "au même endroit"] }
];

/** Chapitre 8 : trois façons d'agir sur une difficulté cognitive, avec un exemple pour la mémoire. */
export function RestaurerCompenserAmenager() {
  return (
    <Svg id="restaurer-compenser-amenager" h={268} narrow={{ h: narrowH, children: <Narrow /> }} title="Restaurer, compenser, aménager" desc="Restaurer : entraîner la fonction, par exemple catégoriser une liste pour mieux la retenir. Compenser : contourner la difficulté avec des aides externes, par exemple agenda et alarmes. Aménager : modifier l’environnement, par exemple toujours poser ses clés au même endroit.">
      {FACONS.map((f, i) => (
        <g key={f.title}>
          <Icon i={i} x={i * 232 + 108} y={34} tone={f.tone} />
          <Card x={i * 232} y={74} w={216} tone={f.tone} titleSize={22} title={[f.title]} text={f.text} />
        </g>
      ))}
      <Txt x={340} y={262} muted italic>
        Les trois se combinent souvent.
      </Txt>
    </Svg>
  );
}

/** Téléphone : une ligne par façon d'agir, le pictogramme à gauche. */
const h = cardH({ title: ["x"], text: ["x", "x", "x", "x"] });
const narrowH = 3 * (h + 10) + 30;

function Narrow() {
  return (
    <>
      {FACONS.map((f, i) => {
        const y = i * (h + 10);
        return (
          <g key={f.title}>
            <Icon i={i} x={25} y={y + h / 2} tone={f.tone} small />
            <Card x={56} y={y} w={240} tone={f.tone} title={[f.title]} text={f.narrow} />
          </g>
        );
      })}
      <Txt x={148} y={3 * (h + 10) + 20} muted italic>
        Les trois se combinent souvent.
      </Txt>
    </>
  );
}
