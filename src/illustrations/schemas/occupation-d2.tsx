import { Arrow, curvePath, Label, r2, Svg } from "../kit";

/** Chapitre 6 : relation hyperbolique entre dose et occupation des récepteurs D2 (courbe théorique). */
const BOX: [number, number, number, number] = [78, 30, 440, 246];
const BOX_N: [number, number, number, number] = [58, 128, 236, 210];
const K = 25; // dose (en % de la dose habituelle) qui occupe la moitié des récepteurs
export const occ = (d: number) => (100 * d) / (d + K);
const THRESHOLDS: [number, string][] = [
  [65, "réponse clinique"],
  [72, "prolactine"],
  [78, "effets moteurs"]
];

export function OccupationD2() {
  return (
    <Svg
      id="occupation-d2"
      w={560}
      h={360}
      narrow={{ h: 414, children: <Plot narrow /> }}
      title="Dose et occupation des récepteurs D2 : une courbe hyperbolique"
      desc="Courbe théorique. En abscisse, la dose en pourcentage de la dose habituelle ; en ordonnée, la part des récepteurs D2 occupés. La courbe monte vite aux faibles doses puis s’aplatit. Seuils repérés en imagerie : réponse clinique au-delà d’environ 65 %, élévation de la prolactine au-delà de 72 %, effets moteurs au-delà de 78 %. Passer de 100 % à 75 % de la dose ne fait perdre qu’environ 5 points d’occupation ; passer de 25 % à zéro en fait perdre 50."
    >
      <Plot />
    </Svg>
  );
}

/** Le tracé, en version large ou étroite (téléphone). */
function Plot({ narrow }: { narrow?: boolean }) {
  const box = narrow ? BOX_N : BOX;
  const { d, sx, sy } = curvePath(occ, [0, 100], [0, 100], box, 160);
  const x0 = box[0];
  const y0 = box[1] + box[3];
  return (
    <>
      {narrow && <Label x={0} y={14} size={13} anchor="start" muted lines={["En pointillé, les seuils", "d’occupation : 65 % réponse", "clinique, 72 % prolactine,", "78 % effets moteurs."]} />}
      {THRESHOLDS.map(([v, name]) => (
        <g key={v}>
          <line x1={x0} y1={sy(v)} x2={x0 + box[2]} y2={sy(v)} className="fig-grid" strokeDasharray="4 4" />
          {!narrow && (
            <g className="fig-halo">
              <Label x={x0 + 8} y={sy(v) - 3} size={12.5} anchor="start" muted>
                {`${v} % : ${name}`}
              </Label>
            </g>
          )}
        </g>
      ))}
      <line x1={x0} y1={y0} x2={x0 + box[2]} y2={y0} className="fig-line" />
      <line x1={x0} y1={y0} x2={x0} y2={box[1]} className="fig-line" />
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <Label x={sx(v)} y={y0 + 20} size={13}>
            {`${v} %`}
          </Label>
          <Label x={x0 - 8} y={sy(v) + 5} size={13} anchor="end">
            {`${v} %`}
          </Label>
        </g>
      ))}
      <Label x={x0 + box[2] / 2} y={y0 + 48} size={14} weight={700} lines={narrow ? ["dose, en % de la", "dose habituelle"] : ["dose, en % de la dose habituelle"]} />
      <Label x={narrow ? 0 : 14} y={box[1] - (narrow ? 20 : 8)} size={14} weight={700} anchor="start">
        récepteurs D2 occupés
      </Label>
      <path d={d} className="fig-stroke fig-blue" strokeWidth={3.4} />

      {/* en haut de la courbe : retirer un quart change peu */}
      <line x1={sx(75)} y1={sy(occ(75))} x2={sx(75)} y2={y0} className="fig-grid" strokeDasharray="2 4" />
      <line x1={sx(100)} y1={sy(occ(100))} x2={sx(100)} y2={y0} className="fig-grid" strokeDasharray="2 4" />
      <circle cx={r2(sx(100))} cy={r2(sy(occ(100)))} r={5.5} className="fig-dot fig-blue" />
      <circle cx={r2(sx(75))} cy={r2(sy(occ(75)))} r={5.5} className="fig-dot fig-blue" />
      <g className="fig-halo">
        <Label x={narrow ? box[0] + box[2] : sx(87.5)} y={sy(occ(75)) + 44} size={13.5} weight={700} anchor={narrow ? "end" : "middle"} lines={["−25 % de dose :", "−5 points"]} />
      </g>

      {/* en bas de la courbe : la dernière marche */}
      <circle cx={r2(sx(25))} cy={r2(sy(occ(25)))} r={5.5} className="fig-dot fig-red" />
      <circle cx={r2(sx(0))} cy={r2(sy(0))} r={5.5} className="fig-dot fig-red" />
      <Arrow from={[sx(25) + 10, sy(occ(25))]} to={[sx(25) + 10, sy(2)]} tone="red" width={2.6} />
      <g className="fig-halo">
        <Label x={sx(25) + 20} y={sy(30)} size={13.5} weight={700} anchor="start" lines={["de 25 % à 0 :", "−50 points"]} />
      </g>
    </>
  );
}
