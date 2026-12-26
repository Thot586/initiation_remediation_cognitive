import { r2, Svg, Txt, WN } from "../kit";

/** Chapitre 10 : tailles d'effet de la remédiation de la neurocognition dans quatre méta-analyses (d'après le tableau du chapitre). */
const ROWS = [
  { name: "McGurk et al., 2007", cog: [0.41, 0.41], fct: 0.36 },
  { name: "Wykes et al., 2011", cog: [0.45, 0.45], fct: 0.42 },
  { name: "Vita et al., 2021", cog: [0.29, 0.29], fct: 0.22 },
  { name: "Lejeune et al., 2021", cog: [0.19, 0.33], fct: 0.21 }
];
const MAX = 0.6;
const fr = (v: number) => v.toFixed(2).replace(".", ",");
const valeurCog = (r: (typeof ROWS)[number]) => (r.cog[0] !== r.cog[1] ? `${fr(r.cog[0])} à ${fr(r.cog[1])}` : fr(r.cog[0]));

/** Un repère vertical de y1 à y2, interrompu là où une valeur est écrite. */
function repere(x: number, y1: number, y2: number, rows: number[], sx: (v: number) => number) {
  const trous = ROWS.flatMap((r, i) => {
    const y = rows[i];
    const fct = Math.abs(sx(r.fct) - x) < 26 ? [[y - 34, y - 11]] : [];
    const debut = sx(Math.max(r.cog[1], r.fct)) + 18;
    const cog = x > debut - 8 && x < debut + valeurCog(r).length * 9.5 + 8 ? [[y - 11, y + 13]] : [];
    return [...fct, ...cog];
  }).sort((a, b) => a[0] - b[0]);
  let d = `M${x} ${y1}`;
  for (const [haut, bas] of trous) d += ` V${haut} M${x} ${bas}`;
  return `${d} V${y2}`;
}

/** Une ligne : le trait entre les deux effets, les points et leurs valeurs (fonctionnement à part, cognition à droite). */
function Row({ r, y, sx, under }: { r: (typeof ROWS)[number]; y: number; sx: (v: number) => number; under?: boolean }) {
  const plage = r.cog[0] !== r.cog[1];
  return (
    <g>
      <line x1={sx(Math.min(r.cog[0], r.fct))} y1={y} x2={sx(Math.max(r.cog[1], r.fct))} y2={y} className="f-lien" />
      {plage && <line x1={sx(r.cog[0])} y1={y} x2={sx(r.cog[1])} y2={y} className="f-plage ton-fig2" />}
      <circle cx={sx(r.fct)} cy={y} r={8} className="f-point ton-fig1" />
      {!plage && <circle cx={sx(r.cog[0])} cy={y} r={8} className="f-point ton-fig2" />}
      <g className="f-halo">
        <Txt x={sx(r.fct)} y={y + (under ? 30 : -17)} tone="fig1" bold>
          {fr(r.fct)}
        </Txt>
      </g>
      <g className="f-halo">
        <Txt x={sx(Math.max(r.cog[1], r.fct)) + 18} y={y + 6} anchor="start" tone="fig2" bold>
          {valeurCog(r)}
        </Txt>
      </g>
    </g>
  );
}

function Legende({ y, x2 }: { y: number; x2: number }) {
  return (
    <>
      <circle cx={8} cy={y} r={8} className="f-point ton-fig2" />
      <Txt x={24} y={y + 6} bold anchor="start" tone="fig2">
        Cognition
      </Txt>
      <circle cx={x2} cy={y} r={8} className="f-point ton-fig1" />
      <Txt x={x2 + 16} y={y + 6} bold anchor="start" tone="fig1">
        Fonctionnement
      </Txt>
    </>
  );
}

export function MetaNeurocognition() {
  const sx = (v: number) => r2(214 + (v / MAX) * 396);
  const rows = ROWS.map((_, i) => 82 + i * 62);
  return (
    <Svg id="meta-neurocognition" h={358} narrow={{ h: 514, children: <Narrow /> }} title="Effets de la remédiation sur la cognition et sur le fonctionnement" desc="Tailles d’effet (d) dans quatre méta-analyses. McGurk 2007 : cognition 0,41, fonctionnement 0,36. Wykes 2011 : 0,45 et 0,42. Vita 2021 : 0,29 et 0,22. Lejeune 2021 : cognition 0,19 à 0,33, fonctionnement 0,21. Tous les effets se situent entre petit et moyen.">
      <Legende y={14} x2={152} />
      {[0, 0.2, 0.5].map((v) => (
        <g key={v}>
          <path d={v ? repere(sx(v), 40, 298, rows, sx) : `M${sx(v)} 40 V298`} className={v ? "f-repere" : "f-axe"} />
          <Txt x={sx(v)} y={322} muted>
            {fr(v)}
          </Txt>
        </g>
      ))}
      <Txt x={0} y={322} anchor="start" muted>
        taille d’effet (d)
      </Txt>
      <Txt x={sx(0.2)} y={348} bold muted>
        petit effet
      </Txt>
      <Txt x={sx(0.5)} y={348} bold muted>
        moyen
      </Txt>
      {ROWS.map((r, i) => {
        const y = rows[i];
        return (
          <g key={r.name}>
            <line x1={0} y1={y + 30} x2={680} y2={y + 30} className="f-filet" />
            <Txt x={0} y={y + 6} anchor="start">
              {r.name}
            </Txt>
            <Row r={r} y={y} sx={sx} />
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : le nom de chaque méta-analyse passe au-dessus de sa ligne. */
function Narrow() {
  const sx = (v: number) => r2(12 + (v / MAX) * 272);
  const bas = 432;
  return (
    <>
      <Legende y={14} x2={132} />
      {ROWS.map((r, i) => {
        const y = 100 + i * 92;
        return (
          <g key={r.name}>
            <line x1={0} y1={y - 56} x2={WN} y2={y - 56} className="f-filet" />
            <Txt x={0} y={y - 30} bold anchor="start">
              {r.name}
            </Txt>
            <Row r={r} y={y} sx={sx} under />
          </g>
        );
      })}
      <line x1={0} y1={bas - 10} x2={WN} y2={bas - 10} className="f-axe" />
      {[0, 0.2, 0.5].map((v) => (
        <g key={v}>
          <line x1={sx(v)} y1={bas - 16} x2={sx(v)} y2={bas - 4} className="f-axe" />
          <Txt x={sx(v)} y={bas + 18} muted anchor={v ? "middle" : "start"}>
            {fr(v)}
          </Txt>
        </g>
      ))}
      <Txt x={sx(0.2)} y={bas + 42} bold muted>
        petit effet
      </Txt>
      <Txt x={sx(0.5)} y={bas + 42} bold muted>
        moyen
      </Txt>
      <Txt x={0} y={bas + 72} anchor="start" muted>
        taille d’effet (d)
      </Txt>
    </>
  );
}
