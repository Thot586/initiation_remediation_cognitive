import { Box, Label, Svg, type Tone } from "../kit";

/** Chapitre 1 : ce que l'on peut proposer aux personnes, époque par époque (le détail est dans le tableau qui suit). */
type Era = { when: string[]; title: string[]; change: string[]; tone: Tone };
export const ERAS: Era[] = [
  { when: ["jusqu’aux", "années 1950"], title: ["On isole"], change: ["asile, contention : protéger,", "mais à l’écart de la cité"], tone: "plain" },
  { when: ["à partir", "de 1952"], title: ["On ouvre les portes"], change: ["premiers antipsychotiques :", "sortir de l’hôpital, malgré", "des effets moteurs"], tone: "blue" },
  { when: ["années 1990"], title: ["On choisit selon", "la tolérance"], change: ["nouveaux antipsychotiques :", "choisir selon les effets", "indésirables"], tone: "violet" },
  { when: ["années", "2000-2010"], title: ["On soigne le", "fonctionnement"], change: ["remédiation, psychoéducation :", "agir sur la vie quotidienne"], tone: "yellow" },
  { when: ["aujourd’hui"], title: ["On décide avec", "la personne"], change: ["décision partagée : le projet", "de la personne guide les soins"], tone: "green" }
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
