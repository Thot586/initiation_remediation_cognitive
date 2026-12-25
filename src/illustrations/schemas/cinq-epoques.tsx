import { Box, Label, Svg, type Tone, boxH } from "../kit";

/** Chapitre 1 : ce que l'on peut proposer aux personnes, époque par époque (le détail est dans le tableau qui suit). */
type Era = { when: string[]; title: string[]; change: string[]; tone: Tone; one: string; titleN: string[]; whenOne: string; changeN: string[] };
export const ERAS: Era[] = [
  { when: ["jusqu’aux", "années 1950"], title: ["On isole"], change: ["asile, contention : protéger,", "mais à l’écart de la cité"], tone: "plain", one: "On isole", titleN: ["On isole"], whenOne: "jusqu’aux années 1950", changeN: ["asile, contention :", "protéger, mais à l’écart", "de la cité"] },
  { when: ["à partir", "de 1952"], title: ["On ouvre les portes"], change: ["premiers antipsychotiques :", "sortir de l’hôpital, malgré", "des effets moteurs"], tone: "blue", one: "On ouvre les portes", titleN: ["On ouvre les portes"], whenOne: "à partir de 1952", changeN: ["premiers antipsychotiques :", "sortir de l’hôpital, malgré", "des effets moteurs"] },
  { when: ["années 1990"], title: ["On choisit selon", "la tolérance"], change: ["nouveaux antipsychotiques :", "choisir selon les effets", "indésirables"], tone: "violet", one: "On choisit selon la tolérance", titleN: ["On choisit selon", "la tolérance"], whenOne: "années 1990", changeN: ["nouveaux antipsychotiques :", "choisir selon les effets", "indésirables"] },
  { when: ["années", "2000-2010"], title: ["On soigne le", "fonctionnement"], change: ["remédiation, psychoéducation :", "agir sur la vie quotidienne"], tone: "yellow", one: "On soigne le fonctionnement", titleN: ["On soigne le", "fonctionnement"], whenOne: "années 2000-2010", changeN: ["remédiation,", "psychoéducation : agir sur", "la vie quotidienne"] },
  { when: ["aujourd’hui"], title: ["On décide avec", "la personne"], change: ["décision partagée : le projet", "de la personne guide les soins"], tone: "green", one: "On décide avec la personne", titleN: ["On décide avec", "la personne"], whenOne: "aujourd’hui", changeN: ["décision partagée : le", "projet de la personne", "guide les soins"] }
];

const ROW = 66;
const TOP = 38;

export function CinqEpoques() {
  return (
    <Svg
      id="cinq-epoques"
      w={560}
      h={378}
      title="Ce que l’on peut proposer, époque par époque"
      narrow={{ h: 868, children: <Narrow /> }}
      desc={ERAS.map((e) => `${e.when.join(" ")} : ${e.title.join(" ")} ; ${e.change.join(" ")}.`).join(" ")}
    >
      <Label x={334} y={20} size={13} weight={700} anchor="start" muted>
        ce que l’on propose
      </Label>
      <line x1={120} y1={TOP + 6} x2={120} y2={TOP + 4 * ROW + 50} className="fig-line" strokeWidth={2.4} />
      {ERAS.map((e, i) => {
        const y = TOP + i * ROW;
        return (
          <g key={e.title.join(" ")}>
            <Label x={104} y={y + (e.when.length === 1 ? 33 : 24)} size={13.5} anchor="end" muted lines={e.when} />
            <circle cx={120} cy={y + 28} r={7} className={`fig-dot fig-${e.tone === "plain" ? "ink" : e.tone}`} />
            <Box x={136} y={y + 2} w={186} h={54} tone={e.tone} strong={i === 4} title={e.title} size={15} />
            <Label x={334} y={y + 33 - (e.change.length - 1) * 9} size={13.5} anchor="start" lines={e.change} />
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : une frise verticale ; chaque époque dit ce que l'on fait et ce que cela change. */
function Narrow() {
  let y = 0;
  const rows = ERAS.map((e) => {
    const h = boxH(e.titleN.length, e.changeN.length);
    const row = { e, y, h };
    y += 28 + h + 14;
    return row;
  });
  return (
    <>
      <line x1={9} y1={10} x2={9} y2={y - 24} className="fig-line" strokeWidth={2.4} />
      {rows.map(({ e, y, h }, i) => (
        <g key={e.one}>
          <circle cx={9} cy={y + 12} r={7} className={`fig-dot fig-${e.tone === "plain" ? "ink" : e.tone}`} />
          <Label x={24} y={y + 18} weight={700} anchor="start" muted>
            {e.whenOne}
          </Label>
          <Box x={24} y={y + 28} w={296} h={h} tone={e.tone} strong={i === 4} align="start" title={e.titleN} lines={e.changeN} />
        </g>
      ))}
    </>
  );
}
