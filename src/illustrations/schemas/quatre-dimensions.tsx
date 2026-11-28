import { Box, Label, Svg, type Tone } from "../kit";

/** Chapitre 2 : les quatre dimensions du rétablissement, le rétablissement personnel au centre (d'après Franck, 2017, adapté de van der Stel, 2012). */
const R = 86;
const SOCIAL = { x: 330, y: 100 };
const PERSONNEL = { x: 330, y: 322 };
const CLINIQUE = { x: 120, y: 478 };
const FONCTIONNEL = { x: 540, y: 478 };

function Disc({ x, y, tone, lines, strong }: { x: number; y: number; tone: Tone; lines: string[]; strong?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={R} className={`fig-box fig-${tone}${strong ? " is-strong" : ""}`} />
      <Label x={x} y={y + 7 - ((lines.length - 1) * 24.7) / 2} size={19} weight={700} lines={lines} />
    </g>
  );
}

export function QuatreDimensions() {
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="fig-line" strokeWidth={4} />;
  return (
    <Svg
      id="quatre-dimensions"
      w={660}
      h={572}
      narrow={{ h: 384, children: <Narrow /> }}
      title="Les quatre dimensions du rétablissement"
      desc="Quatre cercles reliés. Au centre, le rétablissement personnel : restauration du sens de l’existence, responsabilisation, espoir. En haut, le rétablissement social : autonomie en termes de logement, d’emploi, de revenu et de relations sociales. En bas à gauche, le rétablissement clinique, la rémission symptomatique, auquel contribuent les interventions psychologiques et pharmacologiques. En bas à droite, le rétablissement fonctionnel : la capacité à affronter des situations, à se saisir de ses capacités et de ses limitations. Les trois dimensions extérieures sont reliées entre elles et au rétablissement personnel."
    >
      {edge(SOCIAL, CLINIQUE)}
      {edge(SOCIAL, FONCTIONNEL)}
      {edge(CLINIQUE, FONCTIONNEL)}
      {edge(PERSONNEL, SOCIAL)}
      {edge(PERSONNEL, CLINIQUE)}
      {edge(PERSONNEL, FONCTIONNEL)}

      <Disc {...SOCIAL} tone="blue" lines={["Rétablissement", "social"]} />
      <Disc {...CLINIQUE} tone="ink" lines={["Rétablissement", "clinique"]} />
      <Disc {...FONCTIONNEL} tone="red" lines={["Rétablissement", "fonctionnel"]} />
      <Disc {...PERSONNEL} tone="green" strong lines={["Rétablissement", "personnel"]} />

      <Label x={430} y={50} size={17} anchor="start" italic lines={["Autonomie : logement,", "emploi, revenu,", "relations sociales"]} />
      <Label x={330} y={432} size={17} italic lines={["Sens de l’existence,", "responsabilisation, espoir"]} />
      <Label x={14} y={226} size={17} anchor="start" italic lines={["Rémission", "des symptômes ;", "soins psychologiques", "et médicamenteux"]} />
      <Label x={646} y={226} size={17} anchor="end" italic lines={["Affronter", "les situations,", "se saisir de ses capacités", "et de ses limites"]} />
    </Svg>
  );
}

/** Téléphone : le rétablissement personnel en tête, les trois autres dimensions reliées à lui. */
function Narrow() {
  const dims: { tone: Tone; title: string; lines: string[] }[] = [
    { tone: "blue", title: "Rétablissement social", lines: ["autonomie : logement, emploi,", "revenu, relations sociales"] },
    { tone: "ink", title: "Rétablissement clinique", lines: ["rémission des symptômes ; soins", "psychologiques et médicamenteux"] },
    { tone: "red", title: "Rétablissement fonctionnel", lines: ["affronter les situations, se saisir", "de ses capacités et de ses limites"] }
  ];
  return (
    <>
      <Box x={0} y={0} w={320} h={78} tone="green" strong title={["Rétablissement personnel"]} lines={["sens de l’existence,", "responsabilisation, espoir"]} size={15} />
      <line x1={12} y1={78} x2={12} y2={316} className="fig-line" strokeWidth={3} />
      {dims.map((d, i) => {
        const y = 100 + i * 92;
        return (
          <g key={d.title}>
            <line x1={12} y1={y + 39} x2={24} y2={y + 39} className="fig-line" strokeWidth={3} />
            <Box x={24} y={y} w={296} h={78} tone={d.tone} title={[d.title]} lines={d.lines} size={15} />
          </g>
        );
      })}
      <Label x={160} y={378} size={13} muted italic>
        Les quatre dimensions sont liées entre elles.
      </Label>
    </>
  );
}
