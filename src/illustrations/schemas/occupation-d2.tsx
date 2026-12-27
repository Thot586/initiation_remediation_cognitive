import { curvePath, Svg, Txt, Wire } from "../kit";

/** Chapitre 6 : relation hyperbolique entre dose et occupation des récepteurs D2 (courbe théorique). */
const K = 25; // dose (en % de la dose habituelle) qui occupe la moitié des récepteurs
const occ = (d: number) => (100 * d) / (d + K);
const THRESHOLDS: [number, string][] = [
  [65, "réponse clinique"],
  [72, "prolactine"],
  [78, "effets moteurs"]
];

export function OccupationD2() {
  return (
    <Svg
      id="occupation-d2"
      h={448}
      narrow={{ h: 506, children: <Plot narrow /> }}
      title="Dose et occupation des récepteurs D2 : une courbe hyperbolique"
      desc="Courbe théorique. En abscisse, la dose en pourcentage de la dose habituelle ; en ordonnée, la part des récepteurs D2 occupés. La courbe monte vite aux faibles doses puis s’aplatit. Seuils repérés en imagerie : réponse clinique au-delà d’environ 65 %, élévation de la prolactine au-delà de 72 %, effets moteurs au-delà de 78 %. Une même baisse de dose fait perdre environ 5 points d’occupation tout en haut de la courbe, et environ 50 points tout en bas."
    >
      <Plot />
    </Svg>
  );
}

/** Le tracé, en version large ou étroite (téléphone). */
function Plot({ narrow }: { narrow?: boolean }) {
  const box: [number, number, number, number] = narrow ? [58, 156, 214, 270] : [62, 44, 586, 340];
  const { d, sx, sy } = curvePath(occ, [0, 100], [0, 100], box, 160);
  const [x0, top, w, h] = box;
  const y0 = top + h;
  return (
    <>
      {narrow && <Txt x={0} y={16} anchor="start" muted lines={["En pointillé, les seuils", "d’occupation : 65 % réponse", "clinique, 72 % prolactine,", "78 % effets moteurs."]} />}
      <Txt x={0} y={top - 20} bold anchor="start">
        récepteurs D2 occupés
      </Txt>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          {/* à 75 %, le filet passerait sur les noms des seuils */}
          {v !== 75 && <line x1={x0} y1={sy(v)} x2={x0 + w} y2={sy(v)} className={v ? "f-filet" : "f-axe"} />}
          <Txt x={x0 - 8} y={sy(v) + 6} anchor="end" muted>
            {`${v} %`}
          </Txt>
          {(!narrow || v % 50 === 0) && (
            <Txt x={sx(v)} y={y0 + 24} muted anchor={!narrow ? "middle" : v === 0 ? "start" : v === 100 ? "end" : "middle"}>
              {`${v} %`}
            </Txt>
          )}
        </g>
      ))}
      {THRESHOLDS.map(([v, name]) => (
        <g key={v}>
          <line x1={x0} y1={sy(v)} x2={x0 + w} y2={sy(v)} className="f-repere" />
          {!narrow && (
            <Txt x={x0 + 8} y={sy(v) - 5} anchor="start" muted>
              {`${v} % : ${name}`}
            </Txt>
          )}
        </g>
      ))}
      <Txt x={x0 + w / 2} y={y0 + 52} bold lines={narrow ? ["dose, en % de la", "dose habituelle"] : ["dose, en % de la dose habituelle"]} />
      <path d={d} className="f-courbe ton-fig1" />

      {/* en haut de la courbe : la baisse change peu */}
      {!narrow && <path d={`M${sx(75)} ${sy(occ(75))} V${y0} M${sx(100)} ${sy(occ(100))} V${y0}`} className="f-repere" />}
      <circle cx={sx(100)} cy={sy(occ(100))} r={6} className="f-point ton-fig1" />
      <circle cx={sx(75)} cy={sy(occ(75))} r={6} className="f-point ton-fig1" />
      <Txt x={narrow ? x0 + w - 4 : sx(87.5)} y={sy(50)} bold anchor={narrow ? "end" : "middle"} tone="fig1" lines={["même baisse :", "−5 points"]} />

      {/* en bas de la courbe : la même baisse, la dernière marche */}
      <circle cx={sx(25)} cy={sy(occ(25))} r={6} className="f-point ton-fig3" />
      <circle cx={sx(0)} cy={sy(0)} r={6} className="f-point ton-fig3" />
      <Wire pts={[[sx(25) + 12, sy(occ(25))], [sx(25) + 12, sy(1)]]} tone="fig3" heads="both" width={2.5} />
      <Txt x={sx(25) + 24} y={sy(24)} bold anchor="start" tone="fig3" lines={["même baisse :", "−50 points"]} />
    </>
  );
}
