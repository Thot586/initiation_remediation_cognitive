import { curvePath, normalPdf, Svg, Txt, W, Wire, WN } from "../kit";

/** Chapitre 7 : performances cognitives moyennes, environ un écart-type sous la population générale. */
const DOM: [number, number] = [-4.2, 3.2];
const RANGE: [number, number] = [0, 0.42];
const signe = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

/** Les deux cloches, leur axe gradué et l'écart entre les deux moyennes. */
function courbes(box: [number, number, number, number]) {
  const pop = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, box, 140, true);
  const sz = curvePath((x) => normalPdf(x, -1, 1), DOM, RANGE, box, 140, true);
  const { sx, sy } = pop;
  const base = sy(0);
  const haut = sy(0.399) - 16;
  const dessin = (
    <>
      <path d={pop.d} className="f-aire ton-fig4" />
      <path d={sz.d} className="f-aire ton-fig2" />
      <line x1={box[0]} y1={base} x2={box[0] + box[2]} y2={base} className="f-axe" />
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={base} x2={sx(v)} y2={base + 6} className="f-axe" />
          <Txt x={sx(v)} y={base + 26} muted>
            {signe(v)}
          </Txt>
        </g>
      ))}
      <path d={`M${sx(0)} ${base} V${haut - 8} M${sx(-1)} ${base} V${haut - 8}`} className="f-repere" />
      <Wire pts={[[sx(-1) + 2, haut], [sx(0) - 2, haut]]} heads="both" />
      <Txt x={(sx(-1) + sx(0)) / 2} y={haut - 16} bold>
        environ 1 écart-type
      </Txt>
    </>
  );
  return { sx, sy, base, dessin };
}

export function EcartType() {
  const { sx, sy, base, dessin } = courbes([10, 52, 660, 220]);
  return (
    <Svg id="ecart-type" h={380} narrow={{ h: 464, children: <Narrow /> }} title="Un écart-type, et beaucoup de chevauchement" desc="Deux courbes en cloche : la population générale, centrée sur 0, et les personnes vivant avec une schizophrénie, centrées environ un écart-type plus bas. Les deux distributions se chevauchent largement : une partie des personnes a des performances dans la norme.">
      {dessin}
      <Txt x={sx(-2.25)} y={sy(0.29)} bold anchor="end" tone="fig2" lines={["Personnes vivant avec", "une schizophrénie"]} />
      <Txt x={sx(1.25)} y={sy(0.29)} bold anchor="start" tone="fig4" lines={["Population", "générale"]} />
      <Txt x={W / 2} y={base + 54} muted>
        performance cognitive, en écarts-types
      </Txt>
      <Txt x={W / 2} y={374} size={19} title>
        Large chevauchement : beaucoup de personnes restent dans la norme.
      </Txt>
    </Svg>
  );
}

/** Téléphone : la légende passe au-dessus des courbes, le message en trois lignes. */
function Narrow() {
  const { base, dessin } = courbes([4, 116, WN - 8, 170]);
  return (
    <>
      <rect x={0} y={4} width={16} height={16} rx={4} className="f-aire ton-fig2" />
      <Txt x={26} y={18} bold anchor="start" tone="fig2" lines={["personnes vivant avec", "une schizophrénie"]} />
      <rect x={0} y={52} width={16} height={16} rx={4} className="f-aire ton-fig4" />
      <Txt x={26} y={66} bold anchor="start" tone="fig4">
        population générale
      </Txt>
      {dessin}
      <Txt x={WN / 2} y={base + 56} muted lines={["performance cognitive,", "en écarts-types"]} />
      <Txt x={WN / 2} y={base + 112} size={19} title lines={["Large chevauchement :", "beaucoup de personnes", "restent dans la norme."]} />
    </>
  );
}
