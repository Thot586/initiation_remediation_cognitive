import { Svg, Txt, W, WN } from "../kit";

/** Chapitre 1 : ce que l'on peut proposer aux personnes, époque par époque (le détail est dans le tableau qui suit). */
const ERAS: { when: string[]; whenOne: string; title: string[]; change: string[]; narrow?: string[] }[] = [
  { when: ["jusqu’aux", "années 1950"], whenOne: "jusqu’aux années 1950", title: ["On isole"], change: ["asile, contention : protéger,", "mais à l’écart de la cité"], narrow: ["asile, contention :", "protéger, mais à l’écart", "de la cité"] },
  { when: ["à partir", "de 1952"], whenOne: "à partir de 1952", title: ["On ouvre les portes"], change: ["premiers antipsychotiques :", "sortir de l’hôpital, malgré", "des effets moteurs"] },
  { when: ["années 1990"], whenOne: "années 1990", title: ["On choisit selon", "la tolérance"], change: ["nouveaux antipsychotiques :", "choisir selon les effets", "indésirables"] },
  { when: ["années", "2000-2010"], whenOne: "années 2000-2010", title: ["On soigne le", "fonctionnement"], change: ["remédiation, psychoéducation :", "agir sur la vie quotidienne"], narrow: ["remédiation,", "psychoéducation : agir sur", "la vie quotidienne"] },
  { when: ["aujourd’hui"], whenOne: "aujourd’hui", title: ["On décide avec", "la personne"], change: ["décision partagée : le projet", "de la personne guide les soins"], narrow: ["décision partagée : le", "projet de la personne", "guide les soins"] }
];
const ROW = 80;
const TOP = 40;

export function CinqEpoques() {
  return (
    <Svg
      id="cinq-epoques"
      h={TOP + 5 * ROW}
      title="Ce que l’on peut proposer, époque par époque"
      narrow={{ h: narrowH, children: <Narrow /> }}
      desc={ERAS.map((e) => `${e.when.join(" ")} : ${e.title.join(" ")} ; ${e.change.join(" ")}.`).join(" ")}
    >
      <Txt x={400} y={18} bold anchor="start" muted>
        ce que l’on propose
      </Txt>
      <rect x={136} y={TOP + 4 * ROW + 4} width={W - 136} height={ROW - 4} rx={10} className="f-card f-card--pale ton-fig1" />
      <path d={`M122 ${TOP + 28} V${TOP + 4 * ROW + 40}`} className="f-rail" />
      {ERAS.map((e, i) => {
        const y = TOP + i * ROW;
        const last = i === 4;
        return (
          <g key={e.whenOne}>
            <line x1={136} y1={y} x2={W} y2={y} className="f-filet" />
            <Txt x={104} y={y + (e.when.length === 1 ? 48 : 37)} anchor="end" muted lines={e.when} />
            <circle cx={122} cy={y + 42} r={last ? 10 : 7} className={`f-point ton-${last ? "fig1" : "fig2"}`} />
            <Txt x={150} y={y + (e.title.length === 1 ? 48 : 36)} size={19} title anchor="start" tone={last ? "fig1" : undefined} lines={e.title} />
            <Txt x={400} y={y + 46 - (e.change.length - 1) * 11} anchor="start" muted lines={e.change} />
          </g>
        );
      })}
    </Svg>
  );
}

/** Téléphone : une frise verticale ; chaque époque dit ce que l'on fait et ce que cela change. */
const rows = (() => {
  let y = 0;
  return ERAS.map((e) => {
    const change = e.narrow ?? e.change;
    const row = { e, change, y, titre: y + 48, texte: y + 48 + e.title.length * 24 };
    y = row.texte + change.length * 22 + 12;
    return row;
  });
})();
const narrowH = rows[4].texte + rows[4].change.length * 22;

function Narrow() {
  return (
    <>
      <path d={`M10 14 V${rows[4].y + 14}`} className="f-rail" />
      {rows.map(({ e, change, y, titre, texte }, i) => (
        <g key={e.whenOne}>
          {i > 0 && <line x1={28} y1={y - 8} x2={WN} y2={y - 8} className="f-filet" />}
          <circle cx={10} cy={y + 14} r={i === 4 ? 10 : 7} className={`f-point ton-${i === 4 ? "fig1" : "fig2"}`} />
          <Txt x={28} y={y + 20} bold anchor="start" tone="fig2">
            {e.whenOne}
          </Txt>
          <Txt x={28} y={titre} size={19} title anchor="start" tone={i === 4 ? "fig1" : undefined} lines={e.title} />
          <Txt x={28} y={texte} anchor="start" muted lines={change} />
        </g>
      ))}
    </>
  );
}
