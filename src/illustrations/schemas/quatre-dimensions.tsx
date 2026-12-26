import { Card, cardH, Svg, Txt, type Tone, type Variant } from "../kit";

/** Chapitre 2 : les quatre dimensions du rétablissement, le rétablissement personnel au centre (d'après Franck, 2017, adapté de van der Stel, 2012). */
const R = 88;
const SOCIAL = { x: 340, y: 90 };
const PERSONNEL = { x: 340, y: 316 };
const CLINIQUE = { x: 96, y: 470 };
const FONCTIONNEL = { x: 584, y: 470 };

function Disc({ x, y, tone, variant, name }: { x: number; y: number; tone: Tone; variant: Variant; name: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={R} className={`f-card f-card--${variant} ton-${tone}`} />
      <Txt x={x} y={y - 6} size={19} title invert={variant === "plein"} tone={variant === "plein" || tone === "neutre" ? undefined : tone} lines={["Rétablissement", name]} />
    </g>
  );
}

export function QuatreDimensions() {
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }) => <path d={`M${a.x} ${a.y} L${b.x} ${b.y}`} className="f-lien" />;
  return (
    <Svg
      id="quatre-dimensions"
      h={560}
      narrow={{ h: narrowH, children: <Narrow /> }}
      title="Les quatre dimensions du rétablissement"
      desc="Quatre cercles reliés. Au centre, le rétablissement personnel : restauration du sens de l’existence, responsabilisation, espoir. En haut, le rétablissement social : autonomie en termes de logement, d’emploi, de revenu et de relations sociales. En bas à gauche, le rétablissement clinique, la rémission symptomatique, auquel contribuent les interventions psychologiques et pharmacologiques. En bas à droite, le rétablissement fonctionnel : la capacité à affronter des situations, à se saisir de ses capacités et de ses limitations. Les trois dimensions extérieures sont reliées entre elles et au rétablissement personnel."
    >
      {edge(SOCIAL, CLINIQUE)}
      {edge(SOCIAL, FONCTIONNEL)}
      {edge(CLINIQUE, FONCTIONNEL)}
      {edge(PERSONNEL, SOCIAL)}
      {edge(PERSONNEL, CLINIQUE)}
      {edge(PERSONNEL, FONCTIONNEL)}

      <Disc {...SOCIAL} tone="fig4" variant="pale" name="social" />
      <Disc {...CLINIQUE} tone="neutre" variant="pale" name="clinique" />
      <Disc {...FONCTIONNEL} tone="fig5" variant="pale" name="fonctionnel" />
      <Disc {...PERSONNEL} tone="fig1" variant="plein" name="personnel" />

      <Txt x={450} y={60} anchor="start" muted lines={["Autonomie : logement,", "emploi, revenu,", "relations sociales"]} />
      <Txt x={340} y={434} muted lines={["Sens de l’existence,", "responsabilisation, espoir"]} />
      <Txt x={0} y={232} anchor="start" muted lines={["Rémission", "des symptômes ;", "soins psychologiques", "et médicamenteux"]} />
      <Txt x={680} y={232} anchor="end" muted lines={["Affronter", "les situations,", "se saisir de ses capacités", "et de ses limites"]} />
    </Svg>
  );
}

/** Téléphone : le rétablissement personnel en tête, les trois autres dimensions reliées à lui. */
const DIMS: { tone: Tone; title: string; text: string[] }[] = [
  { tone: "fig4", title: "Rétablissement social", text: ["autonomie : logement,", "emploi, revenu,", "relations sociales"] },
  { tone: "neutre", title: "Rétablissement clinique", text: ["rémission des symptômes ;", "soins psychologiques", "et médicamenteux"] },
  { tone: "fig5", title: "Rétablissement fonctionnel", text: ["affronter les situations,", "se saisir de ses capacités", "et de ses limites"] }
];
const tete = cardH({ title: ["x"], text: ["x", "x"] });
const h = cardH({ title: ["x"], text: ["x", "x", "x"] });
const top = tete + 14;
const fin = top + 3 * (h + 10) - 10;
const narrowH = fin + 58;

function Narrow() {
  return (
    <>
      <path d={`M10 ${tete} V${top + 2 * (h + 10) + h / 2} ${DIMS.map((_, i) => `M10 ${top + i * (h + 10) + h / 2} H22`).join(" ")}`} className="f-lien" />
      <Card x={0} y={0} w={296} tone="fig1" variant="plein" title={["Rétablissement personnel"]} text={["sens de l’existence,", "responsabilisation, espoir"]} />
      {DIMS.map((d, i) => (
        <Card key={d.title} x={20} y={top + i * (h + 10)} w={276} tone={d.tone} title={[d.title]} text={d.text} />
      ))}
      <Txt x={148} y={fin + 28} muted italic lines={["Les quatre dimensions sont", "liées entre elles."]} />
    </>
  );
}
