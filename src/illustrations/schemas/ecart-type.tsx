import { Arrow, curvePath, Label, normalPdf, Svg } from "../kit";

/** Chapitre 7 : performances cognitives moyennes, environ un écart-type sous la population générale. */
const BOX: [number, number, number, number] = [30, 44, 500, 196];
const DOM: [number, number] = [-4.2, 3.2];
const RANGE: [number, number] = [0, 0.42];

export function EcartType() {
  const pop = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, BOX, 140, true);
  const sz = curvePath((x) => normalPdf(x, -1, 1), DOM, RANGE, BOX, 140, true);
  const { sx, sy } = pop;
  const ticks = [-3, -2, -1, 0, 1, 2, 3];
  return (
    <Svg id="ecart-type" w={560} h={330} narrow={{ h: 334, children: <Narrow /> }} title="Un écart-type, et beaucoup de chevauchement" desc="Deux courbes en cloche : la population générale, centrée sur 0, et les personnes vivant avec une schizophrénie, centrées environ un écart-type plus bas. Les deux distributions se chevauchent largement : une partie des personnes a des performances dans la norme.">
      <path d={pop.d} className="fig-fill fig-after" />
      <path d={sz.d} className="fig-fill fig-before" />
      <line x1={BOX[0]} y1={sy(0)} x2={BOX[0] + BOX[2]} y2={sy(0)} className="fig-line" />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(0) + 6} className="fig-line" />
          <Label x={sx(v)} y={sy(0) + 24} size={14} muted>
            {v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0"}
          </Label>
        </g>
      ))}
      <Label x={280} y={sy(0) + 50} size={14} muted>
        performance cognitive, en écarts-types
      </Label>
      <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(0.399) - 6} className="fig-line" strokeDasharray="5 4" />
      <line x1={sx(-1)} y1={sy(0)} x2={sx(-1)} y2={sy(0.399) - 6} className="fig-line" strokeDasharray="5 4" />
      <Arrow from={[sx(-1) + 3, sy(0.399) - 16]} to={[sx(0) - 3, sy(0.399) - 16]} both width={2} size={8} />
      <g className="fig-halo">
        <Label x={(sx(-1) + sx(0)) / 2} y={sy(0.399) - 26} size={15} weight={700}>
          environ 1 écart-type
        </Label>
      </g>
      <Label x={sx(-2.2)} y={sy(0.3)} size={15} weight={700} anchor="end" lines={["Personnes vivant avec", "une schizophrénie"]} />
      <Label x={sx(1.25)} y={sy(0.3)} size={15} weight={700} anchor="start" lines={["Population", "générale"]} />
      <Label x={280} y={sy(0) + 74} size={14} weight={700}>
        Large chevauchement : beaucoup de personnes restent dans la norme.
      </Label>
    </Svg>
  );
}

/** Téléphone : la légende passe au-dessus des courbes, le message en deux lignes. */
function Narrow() {
  const box: [number, number, number, number] = [6, 92, 308, 140];
  const pop = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, box, 120, true);
  const sz = curvePath((x) => normalPdf(x, -1, 1), DOM, RANGE, box, 120, true);
  const { sx, sy } = pop;
  return (
    <>
      <rect x={0} y={4} width={14} height={14} rx={3} className="fig-fill fig-before" strokeWidth={1.6} />
      <Label x={22} y={16} size={13.5} weight={700} anchor="start">
        personnes vivant avec une schizophrénie
      </Label>
      <rect x={0} y={26} width={14} height={14} rx={3} className="fig-fill fig-after" strokeWidth={1.6} />
      <Label x={22} y={38} size={13.5} weight={700} anchor="start">
        population générale
      </Label>
      <path d={pop.d} className="fig-fill fig-after" />
      <path d={sz.d} className="fig-fill fig-before" />
      <line x1={box[0]} y1={sy(0)} x2={box[0] + box[2]} y2={sy(0)} className="fig-line" />
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(0) + 6} className="fig-line" />
          <Label x={sx(v)} y={sy(0) + 22} size={13} muted>
            {v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0"}
          </Label>
        </g>
      ))}
      <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(0.399) - 4} className="fig-line" strokeDasharray="5 4" />
      <line x1={sx(-1)} y1={sy(0)} x2={sx(-1)} y2={sy(0.399) - 4} className="fig-line" strokeDasharray="5 4" />
      <Arrow from={[sx(-1) + 3, sy(0.399) - 12]} to={[sx(0) - 3, sy(0.399) - 12]} both width={2} size={7} />
      <g className="fig-halo">
        <Label x={(sx(-1) + sx(0)) / 2} y={sy(0.399) - 20} size={13.5} weight={700}>
          environ 1 écart-type
        </Label>
      </g>
      <Label x={160} y={sy(0) + 44} size={13} muted>
        performance cognitive, en écarts-types
      </Label>
      <Label x={160} y={sy(0) + 70} size={13.5} weight={700} lines={["Large chevauchement : beaucoup de", "personnes restent dans la norme."]} />
    </>
  );
}
