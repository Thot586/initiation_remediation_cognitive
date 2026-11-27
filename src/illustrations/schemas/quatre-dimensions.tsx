import { Glyph, Label, Svg } from "../kit";

/** Chapitre 2 : quatre dimensions du rétablissement, qui avancent à des rythmes différents (exemple). */
const ROWS = [
  { name: "Clinique", sub: "symptômes, santé", p: 0.78, tone: "blue" as const },
  { name: "Fonctionnelle", sub: "autonomie, cognition", p: 0.42, tone: "yellow" as const },
  { name: "Sociale", sub: "logement, travail", p: 0.24, tone: "red" as const },
  { name: "Personnelle", sub: "espoir, sens", p: 0.6, tone: "green" as const }
];
const X0 = 190;
const X1 = 520;

export function QuatreDimensions() {
  return (
    <Svg id="quatre-dimensions" w={540} h={282} title="Quatre dimensions, quatre rythmes" desc="Exemple : la dimension clinique a beaucoup progressé, la dimension personnelle à peu près à moitié, la dimension fonctionnelle un peu moins, la dimension sociale encore peu. Progresser dans l’une ne garantit pas de progresser dans les autres.">
      <Label x={X0} y={22} size={13} anchor="start" muted>
        point de départ
      </Label>
      <Label x={X1} y={22} size={13} anchor="end" muted>
        objectifs de la personne
      </Label>
      {ROWS.map((r, i) => {
        const y = 62 + i * 58;
        const x = X0 + (X1 - X0) * r.p;
        return (
          <g key={r.name}>
            <Label x={20} y={y - 2} size={16} weight={700} anchor="start">
              {r.name}
            </Label>
            <Label x={20} y={y + 17} size={13} anchor="start" muted>
              {r.sub}
            </Label>
            <line x1={X0} y1={y} x2={X1} y2={y} className="fig-road" strokeWidth={8} />
            <line x1={X0} y1={y} x2={x} y2={y} className={`fig-stroke fig-${r.tone}`} strokeWidth={6} />
            <Glyph shape="circle" x={x} y={y} size={20} tone={r.tone} />
          </g>
        );
      })}
      <Label x={20} y={272} size={13} anchor="start" muted italic>
        Exemple fictif : chaque dimension s’évalue à part.
      </Label>
    </Svg>
  );
}
