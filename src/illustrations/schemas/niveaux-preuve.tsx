import { Card, Svg, Txt, type Tone, type Variant } from "../kit";

/** Chapitre 4 : les outils de la boîte, rangés par niveau de preuve (d'après les fiches du chapitre). */
const COLS: { head: string; tone: Tone; variant: Variant; items: string[][] }[] = [
  { head: "Preuves solides", tone: "fig1", variant: "plein", items: [["Remédiation", "cognitive"], ["Emploi accompagné", "(IPS)"], ["Logement d’abord"], ["Interventions", "auprès des proches"], ["Plans de crise,", "directives anticipées"]] },
  { head: "Preuves modérées", tone: "fig1", variant: "pale", items: [["Suivi intensif dans", "le milieu de vie"], ["Psychoéducation"], ["Compétences", "sociales"], ["Pair-aidance"], ["Plans d’autogestion", "(WRAP, IMR)"], ["Thérapies cognitives", "des psychoses (TCC)"], ["Activité physique"]] },
  { head: "En construction", tone: "neutre", variant: "tirets", items: [["Lutte contre", "l’autostigmatisation"], ["Collèges", "de rétablissement"]] }
];

/** Une colonne : son titre, puis les outils séparés par des filets. */
function column(items: string[][]) {
  let y = 56;
  const places = items.map((lines) => {
    const top = y;
    y += lines.length * 22 + 16;
    return { lines, top };
  });
  return { places, h: y };
}

function Column({ c, x, y, w }: { c: (typeof COLS)[number]; x: number; y: number; w: number }) {
  return (
    <g>
      <Card x={x} y={y} w={w} h={48} tone={c.tone} variant={c.variant} title={[c.head]} />
      {column(c.items).places.map(({ lines, top }, i) => (
        <g key={lines[0]}>
          {i > 0 && <line x1={x} y1={y + top} x2={x + w} y2={y + top} className="f-filet" />}
          <Txt x={x + w / 2} y={y + top + 24} lines={lines} />
        </g>
      ))}
    </g>
  );
}

export function NiveauxPreuve() {
  return (
    <Svg id="niveaux-preuve" h={Math.max(...COLS.map((c) => column(c.items).h))} narrow={{ h: narrowH, children: <Narrow /> }} title="Les outils et leur niveau de preuve" desc="Preuves solides : remédiation cognitive, emploi accompagné, logement d’abord, interventions auprès des proches, plans de crise et directives anticipées. Preuves modérées : suivi intensif dans le milieu de vie, psychoéducation, compétences sociales, pair-aidance, plans d’autogestion, thérapie cognitive et comportementale des psychoses, activité physique. En construction : lutte contre l’autostigmatisation, collèges de rétablissement.">
      {COLS.map((c, i) => (
        <Column key={c.head} c={c} x={i * 234} y={0} w={212} />
      ))}
    </Svg>
  );
}

/** Téléphone : un groupe sous l'autre. */
const groups = (() => {
  let y = 0;
  return COLS.map((c) => {
    const top = y;
    y += column(c.items).h + 18;
    return { c, top };
  });
})();
const narrowH = groups[2].top + column(COLS[2].items).h;

function Narrow() {
  return (
    <>
      {groups.map(({ c, top }) => (
        <Column key={c.head} c={c} x={0} y={top} w={296} />
      ))}
    </>
  );
}
