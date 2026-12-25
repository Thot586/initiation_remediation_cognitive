import { Box, Label, Svg, boxH } from "../kit";

/** Chapitre 8 : les quatre ingrédients de la remédiation cognitive, au service des objectifs de la personne. */
const C: [number, number] = [280, 152];
const ITEMS = [
  { x: 6, y: 10, tone: "blue" as const, title: ["Un thérapeute"], lines: ["formé, actif,", "qui questionne"], to: [216, 112] },
  { x: 364, y: 10, tone: "yellow" as const, title: ["Des exercices"], lines: ["répétés, de difficulté", "progressive"], to: [344, 112] },
  { x: 6, y: 210, tone: "red" as const, title: ["Des stratégies"], lines: ["explicites,", "réutilisables"], to: [216, 192] },
  { x: 364, y: 210, tone: "violet" as const, title: ["Le transfert"], lines: ["vers la vie", "quotidienne"], to: [344, 192] }
];
const BW = 190;
const BH = 88;

export function LesQuatreIngredientsDeLaRemediationCognitive() {
  return (
    <Svg
      id="les-quatre-ingredients-de-la-remediation-cognitive"
      w={560}
      h={308}
      title="Les quatre ingrédients de la remédiation cognitive"
      narrow={{ h: 360, children: <Narrow /> }}
      desc="Au centre, les objectifs choisis par la personne. Autour, quatre ingrédients : un thérapeute formé, actif, qui questionne ; des exercices répétés, de difficulté progressive ; des stratégies explicites et réutilisables ; le transfert vers la vie quotidienne."
    >
      {ITEMS.map((it) => {
        const bx = it.x < C[0] ? it.x + BW : it.x;
        const by = it.y < C[1] ? it.y + BH : it.y;
        return <line key={it.title[0]} x1={bx} y1={by} x2={it.to[0]} y2={it.to[1]} className="fig-line" strokeWidth={2} />;
      })}
      <circle cx={C[0]} cy={C[1]} r={74} className="fig-box fig-green is-strong" />
      <Label x={C[0]} y={C[1] - 12} size={16} weight={700} lines={["Objectifs", "choisis par", "la personne"]} />
      {ITEMS.map((it) => (
        <Box key={it.title[0]} x={it.x} y={it.y} w={BW} h={BH} tone={it.tone} title={it.title} lines={it.lines} size={16} />
      ))}
    </Svg>
  );
}

/** Téléphone : deux ingrédients au-dessus, deux en dessous, les objectifs au milieu. */
function Narrow() {
  const h = boxH(1, 3);
  const bas = h + 144;
  const items = [
    { x: 0, y: 0, tone: "blue" as const, title: "Un thérapeute", lines: ["formé, actif,", "qui questionne"] },
    { x: 162, y: 0, tone: "yellow" as const, title: "Des exercices", lines: ["répétés, de", "difficulté", "progressive"] },
    { x: 0, y: bas, tone: "red" as const, title: "Des stratégies", lines: ["explicites,", "réutilisables"] },
    { x: 162, y: bas, tone: "violet" as const, title: "Le transfert", lines: ["vers la vie", "quotidienne"] }
  ];
  const c = h + 72;
  return (
    <>
      <line x1={80} y1={h} x2={122} y2={c - 40} className="fig-line" strokeWidth={2} />
      <line x1={240} y1={h} x2={198} y2={c - 40} className="fig-line" strokeWidth={2} />
      <line x1={80} y1={bas} x2={122} y2={c + 40} className="fig-line" strokeWidth={2} />
      <line x1={240} y1={bas} x2={198} y2={c + 40} className="fig-line" strokeWidth={2} />
      <circle cx={160} cy={c} r={64} className="fig-box fig-green is-strong" />
      <Label x={160} y={c - 16} weight={700} lines={["Objectifs", "choisis par", "la personne"]} />
      {items.map((it) => (
        <Box key={it.title} x={it.x} y={it.y} w={158} h={h} tone={it.tone} title={[it.title]} lines={it.lines} />
      ))}
    </>
  );
}
