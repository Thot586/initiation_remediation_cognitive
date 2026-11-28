import { Box, Label, Svg } from "../kit";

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
