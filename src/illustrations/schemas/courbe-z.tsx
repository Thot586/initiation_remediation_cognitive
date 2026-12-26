import { curvePath, normalPdf, Svg, Txt, W, WN } from "../kit";

/** Chapitre 11 : lire un score, de z au percentile et aux autres échelles. */
const DOM: [number, number] = [-3.2, 3.2];
const RANGE: [number, number] = [0, 0.42];
const MARKS = [
  { z: -2, pc: "2", ns: "4", ic: "70", t: "30" },
  { z: -1.65, pc: "5", ns: "5", ic: "75", t: "33,5" },
  { z: -1, pc: "16", ns: "7", ic: "85", t: "40" },
  { z: 0, pc: "50", ns: "10", ic: "100", t: "50" },
  { z: 1, pc: "84", ns: "13", ic: "115", t: "60" }
];
const ROWS: [string, "pc" | "ns" | "ic" | "t"][] = [
  ["percentile", "pc"],
  ["note standard", "ns"],
  ["indice composite", "ic"],
  ["note T", "t"]
];
const zl = (z: number) => (z === 0 ? "0" : z > 0 ? `+${z}` : `−${String(-z).replace(".", ",")}`);

/** La cloche et sa queue sous le seuil. */
function cloche(box: [number, number, number, number]) {
  const all = curvePath((x) => normalPdf(x), DOM, RANGE, box, 140, true);
  const tail = curvePath((x) => normalPdf(x), [DOM[0], -1.65], RANGE, [box[0], box[1], ((-1.65 - DOM[0]) / (DOM[1] - DOM[0])) * box[2], box[3]], 40, true);
  const base = all.sy(0);
  const dessin = (
    <>
      <path d={all.d} className="f-courbe ton-fig4" />
      <path d={tail.d} className="f-aire f-aire--grise ton-neutre" />
      <line x1={box[0]} y1={base} x2={box[0] + box[2]} y2={base} className="f-axe" />
    </>
  );
  return { sx: all.sx, sy: all.sy, base, dessin };
}

export function CourbeZ() {
  const { sx, sy, base, dessin } = cloche([130, 8, 550, 170]);
  // -2 et -1,65 sont proches : les deux colonnes s'écartent l'une de l'autre.
  const col = (z: number) => sx(z) + (z === -2 ? -16 : z === -1.65 ? 8 : 0);
  return (
    <Svg id="courbe-z" h={base + 176} narrow={{ h: 516, children: <Narrow /> }} title="Score z, percentile et autres échelles" desc="Courbe en cloche des scores. Zone grisée sous z égal à moins 1,65, soit les 5 % les plus bas, seuil souvent retenu pour parler de déficit. Correspondances : z moins 2, 2e percentile, note standard 4, indice composite 70, note T 30 ; z moins 1,65, 5e percentile ; z moins 1, 16e percentile, note standard 7, indice 85, note T 40 ; z 0, 50e percentile, 10, 100, 50 ; z plus 1, 84e percentile, 13, 115, 60.">
      <rect x={col(-1.65) - 27} y={base + 6} width={54} height={168} rx={6} className="f-jauge" />
      {dessin}
      <path d={MARKS.map((m) => `M${sx(m.z)} ${sy(normalPdf(m.z))} V${base}`).join(" ")} className="f-repere" />
      <Txt x={sx(-2.55)} y={sy(0.15)} bold lines={["5 %", "les plus bas"]} />
      <Txt x={0} y={base + 28} bold anchor="start">
        score z
      </Txt>
      {ROWS.map(([name, k], i) => {
        const y = base + 62 + i * 34;
        return (
          <g key={name}>
            <line x1={0} y1={y - 23} x2={W} y2={y - 23} className="f-filet" />
            <Txt x={0} y={y} anchor="start" muted>
              {name}
            </Txt>
            {MARKS.map((m) => (
              <Txt key={m.z} x={col(m.z)} y={y}>
                {m[k]}
              </Txt>
            ))}
          </g>
        );
      })}
      {MARKS.map((m) => (
        <Txt key={m.z} x={col(m.z)} y={base + 28} bold>
          {zl(m.z)}
        </Txt>
      ))}
    </Svg>
  );
}

/** Téléphone : la courbe en haut, puis les échelles l'une sous l'autre, une colonne par score z. */
function Narrow() {
  const { sx, base, dessin } = cloche([0, 56, WN, 110]);
  const col = (i: number) => 28 + i * 60;
  const top = base + 62;
  return (
    <>
      <Txt x={0} y={18} bold anchor="start" lines={["5 % les plus bas", "(z ≤ −1,65)"]} />
      {dessin}
      <line x1={sx(-1.65)} y1={base} x2={sx(-1.65)} y2={56} className="f-repere" />
      {[-2, -1, 0, 1, 2].map((z) => (
        <Txt key={z} x={sx(z)} y={base + 24} muted>
          {zl(z)}
        </Txt>
      ))}
      {/* la colonne du seuil, derrière ses valeurs seulement */}
      {[0, 1, 2, 3, 4].map((r) => (
        <rect key={r} x={col(1) - 26} y={top + 13 + r * 56} width={52} height={24} rx={6} className="f-jauge" />
      ))}
      <Txt x={0} y={top} bold anchor="start">
        score z
      </Txt>
      {MARKS.map((m, i) => (
        <Txt key={m.z} x={col(i)} y={top + 30} bold>
          {zl(m.z)}
        </Txt>
      ))}
      {ROWS.map(([name, k], r) => {
        const y = top + 62 + r * 56;
        return (
          <g key={name}>
            <Txt x={0} y={y} anchor="start" muted>
              {name === "percentile" ? "rang percentile" : name}
            </Txt>
            {MARKS.map((m, i) => (
              <Txt key={m.z} x={col(i)} y={y + 24}>
                {m[k]}
              </Txt>
            ))}
          </g>
        );
      })}
    </>
  );
}
