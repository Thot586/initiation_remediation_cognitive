import { Badge, Box, Label, r2, Svg } from "../kit";

/** Chapitre 2 : les cinq processus du rétablissement (modèle CHIME). */
const ITEMS = [
  { k: "C", title: "Lien", line: "relations, pairs" },
  { k: "H", title: "Espoir", line: "croire au changement" },
  { k: "I", title: "Identité", line: "au-delà du diagnostic" },
  { k: "M", title: "Sens", line: "donner sens au vécu" },
  { k: "E", title: "Pouvoir d’agir", line: "décider pour soi" }
];
const C: [number, number] = [270, 216];
const R = 158;

export function Chime() {
  return (
    <Svg id="chime" w={540} h={420} title="Le modèle CHIME" desc="Cinq processus autour du rétablissement personnel : lien, espoir, identité, sens et pouvoir d’agir. Les initiales anglaises forment le mot CHIME.">
      {ITEMS.map((_, i) => {
        const a = ((-90 + i * 72) * Math.PI) / 180;
        return <line key={i} x1={C[0]} y1={C[1]} x2={r2(C[0] + R * Math.cos(a))} y2={r2(C[1] + R * Math.sin(a))} className="fig-line" />;
      })}
      <circle cx={C[0]} cy={C[1]} r={80} className="fig-box fig-yellow" />
      <Label x={C[0]} y={C[1] - 3} size={16} weight={700} lines={["Rétablissement", "personnel"]} />
      {ITEMS.map((it, i) => {
        const a = ((-90 + i * 72) * Math.PI) / 180;
        const x = C[0] + R * Math.cos(a);
        const y = C[1] + R * Math.sin(a);
        return (
          <g key={it.k}>
            <Box x={x - 82} y={y - 32} w={164} h={64} title={[it.title]} lines={[it.line]} size={16} />
            <Badge x={x - 82} y={y - 32} n={it.k} r={14} tone="yellow" />
          </g>
        );
      })}
    </Svg>
  );
}
