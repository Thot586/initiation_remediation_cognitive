import { Label, Svg } from "../kit";

/** Chapitre 4 : les outils de la boîte, rangés par niveau de preuve (d'après les fiches du chapitre). */
const COLS = [
  { head: "Preuves solides", tone: "green", items: [["Remédiation", "cognitive"], ["Emploi accompagné", "(IPS)"], ["Logement d’abord"], ["Suivi intensif dans", "le milieu de vie"], ["Interventions", "auprès des proches"], ["Plans de crise,", "directives anticipées"]] },
  { head: "Preuves modérées", tone: "yellow", items: [["Psychoéducation"], ["Compétences", "sociales"], ["Pair-aidance"], ["Plans d’autogestion", "(WRAP, IMR)"], ["Thérapies cognitives", "des psychoses (TCC)"], ["Activité physique"]] },
  { head: "En construction", tone: "plain", items: [["Lutte contre", "l’autostigmatisation"], ["Collèges", "de rétablissement"]] }
] as const;

export function NiveauxPreuve() {
  return (
    <Svg id="niveaux-preuve" w={560} h={388} narrow={{ h: narrowH, children: <Narrow /> }} title="Les outils et leur niveau de preuve" desc="Preuves solides : remédiation cognitive, emploi accompagné, logement d’abord, suivi intensif dans le milieu de vie, interventions auprès des proches, plans de crise et directives anticipées. Preuves modérées : psychoéducation, compétences sociales, pair-aidance, plans d’autogestion, thérapie cognitive et comportementale des psychoses, activité physique. En construction : lutte contre l’autostigmatisation, collèges de rétablissement.">
      {COLS.map((c, i) => {
        const x = 12 + i * 184;
        return (
          <g key={c.head}>
            <rect x={x} y={8} width={172} height={34} rx={17} className={`fig-box fig-${c.tone}`} strokeWidth={2} />
            <Label x={x + 86} y={31} size={15} weight={700}>
              {c.head}
            </Label>
            {c.items.map((it, j) => {
              const y = 54 + j * 55;
              return (
                <g key={j}>
                  <rect x={x} y={y} width={172} height={47} rx={9} className={`fig-box fig-${c.tone} fig-soft`} strokeWidth={1.3} />
                  <Label x={x + 86} y={y + (it.length === 1 ? 29 : 20)} size={14} lines={[...it]} />
                </g>
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : un groupe sous l'autre, ses outils sur deux colonnes. */
const groups = (() => {
  let y = 0;
  return COLS.map((c) => {
    const top = y;
    y += 42 + Math.ceil(c.items.length / 2) * 54 + 16;
    return { c, top };
  });
})();
const last = groups[groups.length - 1];
const narrowH = last.top + 42 + Math.ceil(last.c.items.length / 2) * 54 + 4;

function Narrow() {
  return (
    <>
      {groups.map(({ c, top }) => (
        <g key={c.head}>
          <rect x={0} y={top} width={320} height={32} rx={16} className={`fig-box fig-${c.tone}`} strokeWidth={2} />
          <Label x={160} y={top + 22} size={15} weight={700}>
            {c.head}
          </Label>
          {c.items.map((it, j) => {
            const x = (j % 2) * 164;
            const y = top + 42 + Math.floor(j / 2) * 54;
            return (
              <g key={j}>
                <rect x={x} y={y} width={156} height={46} rx={9} className={`fig-box fig-${c.tone} fig-soft`} strokeWidth={1.3} />
                <Label x={x + 78} y={y + (it.length === 1 ? 28 : 19)} size={13.5} lines={[...it]} />
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}
