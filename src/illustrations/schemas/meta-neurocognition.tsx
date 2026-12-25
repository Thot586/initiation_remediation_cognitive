import { Label, Svg } from "../kit";

/** Chapitre 10 : tailles d'effet de la remédiation de la neurocognition dans quatre méta-analyses (d'après le tableau du chapitre). */
const ROWS = [
  { name: "McGurk et al., 2007", cog: [0.41, 0.41], fct: 0.36 },
  { name: "Wykes et al., 2011", cog: [0.45, 0.45], fct: 0.42 },
  { name: "Vita et al., 2021", cog: [0.29, 0.29], fct: 0.22 },
  { name: "Lejeune et al., 2021", cog: [0.19, 0.33], fct: 0.21 }
];
const X0 = 200;
const X1 = 530;
const MAX = 0.6;
const sx = (v: number) => X0 + (v / MAX) * (X1 - X0);
const fr = (v: number) => v.toFixed(2).replace(".", ",");

export function MetaNeurocognition() {
  return (
    <Svg id="meta-neurocognition" w={560} h={300} narrow={{ h: 422, children: <Narrow /> }} title="Effets de la remédiation sur la cognition et sur le fonctionnement" desc="Tailles d’effet (d) dans quatre méta-analyses. McGurk 2007 : cognition 0,41, fonctionnement 0,36. Wykes 2011 : 0,45 et 0,42. Vita 2021 : 0,29 et 0,22. Lejeune 2021 : cognition 0,19 à 0,33, fonctionnement 0,21. Tous les effets se situent entre petit et moyen.">
      {/* légende */}
      <circle cx={X0} cy={22} r={7} className="fig-dot fig-before" />
      <Label x={X0 + 14} y={27} size={14} anchor="start">
        Cognition
      </Label>
      <circle cx={X0 + 120} cy={22} r={7} className="fig-dot fig-after" />
      <Label x={X0 + 134} y={27} size={14} anchor="start">
        Fonctionnement
      </Label>
      {/* repères 0,2 et 0,5 */}
      {[0, 0.2, 0.5].map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={46} x2={sx(v)} y2={250} className="fig-grid" strokeDasharray={v ? "4 4" : undefined} />
          <Label x={sx(v)} y={270} size={13} muted>
            {fr(v)}
          </Label>
        </g>
      ))}
      <Label x={10} y={270} size={13} anchor="start" muted>
        taille d’effet (d)
      </Label>
      <Label x={sx(0.2)} y={290} size={13} muted>
        petit effet
      </Label>
      <Label x={sx(0.5)} y={290} size={13} muted>
        moyen
      </Label>
      {ROWS.map((r, i) => {
        const y = 72 + i * 48;
        return (
          <g key={r.name}>
            <Label x={10} y={y + 5} size={14} anchor="start">
              {r.name}
            </Label>
            <line x1={X0} y1={y} x2={X1} y2={y} className="fig-grid" />
            <line x1={sx(Math.min(r.cog[0], r.fct))} y1={y} x2={sx(Math.max(r.cog[1], r.fct))} y2={y} className="fig-line" strokeWidth={2} />
            {r.cog[0] !== r.cog[1] && <line x1={sx(r.cog[0])} y1={y} x2={sx(r.cog[1])} y2={y} className="fig-stroke fig-before" strokeWidth={8} />}
            <circle cx={sx(r.fct)} cy={y} r={8} className="fig-dot fig-after" />
            {r.cog[0] === r.cog[1] && <circle cx={sx(r.cog[0])} cy={y} r={8} className="fig-dot fig-before" />}
            <Label x={sx(r.fct)} y={y - 13} size={13} muted>
              {fr(r.fct)}
            </Label>
            <Label x={sx(r.cog[1]) + (r.cog[0] !== r.cog[1] ? 14 : 13)} y={y + 5} size={13} anchor="start" muted>
              {r.cog[0] !== r.cog[1] ? `${fr(r.cog[0])} à ${fr(r.cog[1])}` : fr(r.cog[0])}
            </Label>
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : le nom de chaque méta-analyse passe au-dessus de sa ligne. */
function Narrow() {
  const A = 10;
  const B = 310;
  const nx = (v: number) => A + (v / MAX) * (B - A);
  const bas = 92 + 3 * 72 + 36;
  return (
    <>
      <circle cx={8} cy={14} r={7} className="fig-dot fig-before" />
      <Label x={22} y={20} anchor="start">
        Cognition
      </Label>
      <circle cx={136} cy={14} r={7} className="fig-dot fig-after" />
      <Label x={150} y={20} anchor="start">
        Fonctionnement
      </Label>
      {[0, 0.2, 0.5].map((v) => (
        <g key={v}>
          <line x1={nx(v)} y1={40} x2={nx(v)} y2={bas} className="fig-grid" strokeDasharray={v ? "4 4" : undefined} />
          <Label x={nx(v)} y={bas + 20} muted anchor={v ? "middle" : "start"}>
            {fr(v)}
          </Label>
        </g>
      ))}
      <Label x={nx(0.2)} y={bas + 44} muted>
        petit effet
      </Label>
      <Label x={nx(0.5)} y={bas + 44} muted>
        moyen
      </Label>
      <Label x={A} y={bas + 74} anchor="start" muted>
        taille d’effet (d)
      </Label>
      {ROWS.map((r, i) => {
        const y = 92 + i * 72;
        return (
          <g key={r.name}>
            <g className="fig-halo">
              <Label x={A + 4} y={y - 22} weight={700} anchor="start">
                {r.name}
              </Label>
            </g>
            <line x1={A} y1={y} x2={B} y2={y} className="fig-grid" />
            <line x1={nx(Math.min(r.cog[0], r.fct))} y1={y} x2={nx(Math.max(r.cog[1], r.fct))} y2={y} className="fig-line" strokeWidth={2} />
            {r.cog[0] !== r.cog[1] && <line x1={nx(r.cog[0])} y1={y} x2={nx(r.cog[1])} y2={y} className="fig-stroke fig-before" strokeWidth={8} />}
            <circle cx={nx(r.fct)} cy={y} r={8} className="fig-dot fig-after" />
            {r.cog[0] === r.cog[1] && <circle cx={nx(r.cog[0])} cy={y} r={8} className="fig-dot fig-before" />}
            <g className="fig-halo">
              <Label x={nx(r.fct)} y={y + 27} muted>
                {fr(r.fct)}
              </Label>
              <Label x={nx(Math.max(r.cog[1], r.fct)) + 14} y={y + 6} anchor="start" muted>
                {r.cog[0] !== r.cog[1] ? `${fr(r.cog[0])} à ${fr(r.cog[1])}` : fr(r.cog[0])}
              </Label>
            </g>
          </g>
        );
      })}
    </>
  );
}
