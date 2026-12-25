import { curvePath, Label, normalPdf, Svg } from "../kit";

/** Chapitre 11 : lire un score, de z au percentile et aux autres échelles. */
const BOX: [number, number, number, number] = [110, 20, 430, 150];
const DOM: [number, number] = [-3.2, 3.2];
const RANGE: [number, number] = [0, 0.42];
const MARKS = [
  { z: -2, pc: "2", ns: "4", ic: "70", t: "30" },
  { z: -1.65, pc: "5", ns: "5", ic: "75", t: "33,5" },
  { z: -1, pc: "16", ns: "7", ic: "85", t: "40" },
  { z: 0, pc: "50", ns: "10", ic: "100", t: "50" },
  { z: 1, pc: "84", ns: "13", ic: "115", t: "60" }
];
const ROWS: [string, keyof (typeof MARKS)[number]][] = [
  ["percentile", "pc"],
  ["note standard", "ns"],
  ["indice composite", "ic"],
  ["note T", "t"]
];

export function CourbeZ() {
  const all = curvePath((x) => normalPdf(x), DOM, RANGE, BOX, 140, true);
  const tail = curvePath((x) => normalPdf(x), [DOM[0], -1.65], RANGE, [BOX[0], BOX[1], ((-1.65 - DOM[0]) / (DOM[1] - DOM[0])) * BOX[2], BOX[3]], 40, true);
  const { sx, sy } = all;
  const base = sy(0);
  const zl = (z: number) => (z === 0 ? "0" : z > 0 ? `+${z}` : `−${String(-z).replace(".", ",")}`);
  return (
    <Svg id="courbe-z" w={560} h={360} narrow={{ h: 492, children: <Narrow /> }} title="Score z, percentile et autres échelles" desc="Courbe en cloche des scores. Zone grisée sous z égal à moins 1,65, soit les 5 % les plus bas, seuil souvent retenu pour parler de déficit. Correspondances : z moins 2, 2e percentile, note standard 4, indice composite 70, note T 30 ; z moins 1,65, 5e percentile ; z moins 1, 16e percentile, note standard 7, indice 85, note T 40 ; z 0, 50e percentile, 10, 100, 50 ; z plus 1, 84e percentile, 13, 115, 60.">
      <path d={all.d} className="fig-fill fig-after" />
      <path d={tail.d} className="fig-fill fig-before" />
      <line x1={BOX[0]} y1={base} x2={BOX[0] + BOX[2]} y2={base} className="fig-line" />
      <Label x={sx(-2.55)} y={sy(0.1)} size={13} weight={700} lines={["5 %", "les plus bas"]} />
      <Label x={10} y={base + 24} size={14} weight={700} anchor="start">
        score z
      </Label>
      {ROWS.map(([name], i) => (
        <Label key={name} x={10} y={base + 52 + i * 30} size={14} anchor="start" muted>
          {name}
        </Label>
      ))}
      {MARKS.map((m) => (
        <g key={m.z}>
          <line x1={sx(m.z)} y1={sy(normalPdf(m.z))} x2={sx(m.z)} y2={base + 160} className="fig-grid" strokeDasharray={m.z === -1.65 ? undefined : "3 4"} />
          <Label x={sx(m.z) + (m.z === -2 ? -9 : m.z === -1.65 ? 9 : 0)} y={base + 24} size={14} weight={700}>
            {zl(m.z)}
          </Label>
          {ROWS.map(([name, k], i) => (
            <g key={name} className="fig-halo">
              <Label x={sx(m.z) + (m.z === -2 ? -9 : m.z === -1.65 ? 9 : 0)} y={base + 52 + i * 30} size={14}>
                {m[k] as string}
              </Label>
            </g>
          ))}
        </g>
      ))}
    </Svg>
  );
}

/** Téléphone : la courbe en haut, puis les échelles l'une sous l'autre, une colonne par score z. */
function Narrow() {
  const box: [number, number, number, number] = [0, 52, 320, 104];
  const all = curvePath((x) => normalPdf(x), DOM, RANGE, box, 120, true);
  const tail = curvePath((x) => normalPdf(x), [DOM[0], -1.65], RANGE, [box[0], box[1], ((-1.65 - DOM[0]) / (DOM[1] - DOM[0])) * box[2], box[3]], 40, true);
  const { sx, sy } = all;
  const base = sy(0);
  const zl = (z: number) => (z === 0 ? "0" : z > 0 ? `+${z}` : `−${String(-z).replace(".", ",")}`);
  const col = (i: number) => 32 + i * 64;
  const top = base + 56;
  return (
    <>
      <path d={all.d} className="fig-fill fig-after" />
      <path d={tail.d} className="fig-fill fig-before" />
      <line x1={box[0]} y1={base} x2={box[0] + box[2]} y2={base} className="fig-line" />
      <line x1={sx(-1.65)} y1={base} x2={sx(-1.65)} y2={48} className="fig-line" />
      <Label x={0} y={18} weight={700} anchor="start" lines={["5 % les plus bas", "(z ≤ −1,65)"]} />
      {[-2, -1, 0, 1, 2].map((z) => (
        <Label key={z} x={sx(z)} y={base + 22} muted>
          {zl(z)}
        </Label>
      ))}
      {/* La colonne du seuil : une case par valeur, pour ne pas passer sous les noms de ligne. */}
      {[top + 9, ...ROWS.map((_, r) => top + 60 + r * 50)].map((y) => (
        <rect key={y} x={col(1) - 30} y={y} width={60} height={26} rx={8} className="fig-box fig-before" strokeWidth={1.2} />
      ))}
      <Label x={0} y={top} weight={700} anchor="start" muted>
        score z
      </Label>
      {MARKS.map((m, i) => (
        <Label key={m.z} x={col(i)} y={top + 28} weight={700}>
          {zl(m.z)}
        </Label>
      ))}
      {ROWS.map(([name, k], r) => (
        <g key={name}>
          <g className="fig-halo">
            <Label x={0} y={top + 54 + r * 50} weight={700} anchor="start" muted>
              {name === "percentile" ? "rang percentile" : name}
            </Label>
          </g>
          {MARKS.map((m, i) => (
            <Label key={m.z} x={col(i)} y={top + 78 + r * 50}>
              {m[k] as string}
            </Label>
          ))}
        </g>
      ))}
    </>
  );
}
