import { Card, cardH, r2, Svg, Txt, WN } from "../kit";

/** Chapitre 2 : les cinq processus du rétablissement (modèle CHIME). */
const CW = 238;
const CH = cardH({ title: ["x"], text: ["x"], foot: ["x"] });
const ITEMS = [
  { k: "C", en: "Connectedness", title: "Lien", line: "relations, pairs", x: 221, y: 0 },
  { k: "H", en: "Hope", title: "Espoir", line: "croire au changement", x: 442, y: 118 },
  { k: "I", en: "Identity", title: "Identité", line: "au-delà du diagnostic", x: 398, y: 318 },
  { k: "M", en: "Meaning", title: "Sens", line: "donner sens au vécu", x: 44, y: 318 },
  { k: "E", en: "Empowerment", title: "Pouvoir d’agir", line: "décider pour soi", x: 0, y: 118 }
];
const C = [340, 224] as const;
const R = 84;

/** Une carte : l'initiale à gauche, le processus, son exemple et le mot anglais. */
function Item({ it, x, y, w }: { it: (typeof ITEMS)[number]; x: number; y: number; w: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={CH} rx={10} className="f-card f-card--pale ton-fig1" />
      <Txt x={x + 24} y={y + 40} size={28} title tone="fig1">
        {it.k}
      </Txt>
      <Txt x={x + 46} y={y + 31} size={19} title anchor="start" tone="fig1">
        {it.title}
      </Txt>
      <Txt x={x + 46} y={y + 56} anchor="start" muted>
        {it.line}
      </Txt>
      <Txt x={x + 46} y={y + 84} anchor="start" italic muted>
        {it.en}
      </Txt>
    </g>
  );
}

export function Chime() {
  return (
    <Svg id="chime" h={318 + CH} narrow={{ h: narrowH, children: <Narrow /> }} title="Le modèle CHIME : cinq processus du rétablissement" desc="Cinq processus autour du rétablissement personnel : lien, espoir, identité, sens et pouvoir d’agir. Les initiales anglaises forment le mot CHIME.">
      {ITEMS.map((it) => {
        const mx = it.x + CW / 2;
        const my = it.y + CH / 2;
        const a = Math.atan2(my - C[1], mx - C[0]);
        return <path key={it.k} d={`M${r2(C[0] + R * Math.cos(a))} ${r2(C[1] + R * Math.sin(a))} L${mx} ${my}`} className="f-lien" />;
      })}
      <circle cx={C[0]} cy={C[1]} r={R} className="f-card f-card--plein ton-fig1" />
      <Txt x={C[0]} y={C[1] - 6} size={19} title invert lines={["Rétablissement", "personnel"]} />
      {ITEMS.map((it) => (
        <Item key={it.k} it={it} x={it.x} y={it.y} w={CW} />
      ))}
    </Svg>
  );
}

/** Téléphone : les cinq processus en liste, reliés au rétablissement personnel. */
const TOP = 64;
const narrowH = TOP + 5 * (CH + 8) - 8;

function Narrow() {
  return (
    <>
      <path d={`M14 40 V${TOP + 4 * (CH + 8) + CH / 2} ${ITEMS.map((_, i) => `M14 ${TOP + i * (CH + 8) + CH / 2} H30`).join(" ")}`} className="f-lien" />
      <Card x={0} y={0} w={WN} h={48} tone="fig1" variant="plein" title={["Rétablissement personnel"]} />
      {ITEMS.map((it, i) => (
        <Item key={it.k} it={it} x={28} y={TOP + i * (CH + 8)} w={268} />
      ))}
    </>
  );
}
