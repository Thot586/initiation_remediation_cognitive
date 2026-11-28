import { Badge, Box, Label, r2, Svg } from "../kit";

/** Chapitre 2 : les cinq processus du rétablissement (modèle CHIME). */
const ITEMS = [
  { k: "C", en: "Connectedness", title: "Lien", line: "relations, pairs" },
  { k: "H", en: "Hope", title: "Espoir", line: "croire au changement" },
  { k: "I", en: "Identity", title: "Identité", line: "au-delà du diagnostic" },
  { k: "M", en: "Meaning", title: "Sens", line: "donner sens au vécu" },
  { k: "E", en: "Empowerment", title: "Pouvoir d’agir", line: "décider pour soi" }
];
const C: [number, number] = [270, 222];
const R = 158;

export function Chime() {
  return (
    <Svg id="chime" w={540} h={436} title="Le modèle CHIME : cinq processus du rétablissement" desc="Cinq processus autour du rétablissement personnel : lien, espoir, identité, sens et pouvoir d’agir. Les initiales anglaises forment le mot CHIME.">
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
            <Box x={x - 84} y={y - 40} w={168} h={80} title={[it.title]} lines={[it.line]} foot={[it.en]} size={16} />
            <Badge x={x - 84} y={y - 40} n={it.k} r={14} tone="yellow" />
          </g>
        );
      })}
    </Svg>
  );
}
