import { Card, cardH, Svg, Txt, WN } from "../kit";

/** Chapitre 8 : les quatre ingrédients de la remédiation cognitive, au service des objectifs de la personne. */
const ITEMS = [
  { title: ["Un thérapeute"], two: ["Un", "thérapeute"], text: ["formé, actif,", "qui questionne"], narrow: ["formé, actif,", "qui", "questionne"] },
  { title: ["Des exercices"], two: ["Des", "exercices"], text: ["répétés, de difficulté", "progressive"], narrow: ["répétés, de", "difficulté", "progressive"] },
  { title: ["Des stratégies"], two: ["Des", "stratégies"], text: ["explicites,", "réutilisables"], narrow: ["explicites,", "réutilisables"] },
  { title: ["Le transfert"], two: ["Le", "transfert"], text: ["vers la vie", "quotidienne"], narrow: ["vers la vie", "quotidienne"] }
];
const CENTRE = ["Objectifs", "choisis par", "la personne"];

export function LesQuatreIngredientsDeLaRemediationCognitive() {
  return (
    <Svg
      id="les-quatre-ingredients-de-la-remediation-cognitive"
      h={260}
      title="Les quatre ingrédients de la remédiation cognitive"
      narrow={{ h: 2 * H + 184, children: <Narrow /> }}
      desc="Au centre, les objectifs choisis par la personne. Autour, quatre ingrédients : un thérapeute formé, actif, qui questionne ; des exercices répétés, de difficulté progressive ; des stratégies explicites et réutilisables ; le transfert vers la vie quotidienne."
    >
      <path d="M224 50 H280 L302 76 M456 50 H400 L378 76 M224 210 H280 L302 184 M456 210 H400 L378 184" className="f-lien" />
      {ITEMS.map((it, i) => (
        <Card key={it.title[0]} x={i % 2 ? 456 : 0} y={i < 2 ? 0 : 160} w={224} h={100} tone="fig1" title={it.title} text={it.text} />
      ))}
      <circle cx={340} cy={130} r={80} className="f-card f-card--plein ton-fig1" />
      <Txt x={340} y={112} size={19} title invert lines={CENTRE} />
    </Svg>
  );
}

/** Téléphone : deux ingrédients au-dessus, deux en dessous, les objectifs au milieu. */
const H = cardH({ title: ["x", "x"], text: ["x", "x", "x"] });

function Narrow() {
  const h = H;
  const c = h + 92;
  const bas = h + 184;
  return (
    <>
      <path d={`M71 ${h} V${c - 50} L98 ${c - 40} M225 ${h} V${c - 50} L198 ${c - 40} M71 ${bas} V${c + 50} L98 ${c + 40} M225 ${bas} V${c + 50} L198 ${c + 40}`} className="f-lien" />
      <circle cx={WN / 2} cy={c} r={70} className="f-card f-card--plein ton-fig1" />
      <Txt x={WN / 2} y={c - 18} title size={19} invert lines={CENTRE} />
      {ITEMS.map((it, i) => (
        <Card key={it.title[0]} x={i % 2 ? 154 : 0} y={i < 2 ? 0 : bas} w={142} h={h} tone="fig1" title={it.two} text={it.narrow} top />
      ))}
    </>
  );
}
