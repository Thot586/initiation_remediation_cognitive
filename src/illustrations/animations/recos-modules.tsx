import { Card, fade, Num, net, Txt } from "../kit";
import type { Scene } from "./types";

/* Chapitre 9 : RECOS, des modules choisis en croisant le bilan, l'ERF et le choix de la personne (profil fictif). */
const MODULES = [
  ["Mémoire et compré-", "hension verbales"],
  ["Mémoire et attention", "visuo-spatiales"],
  ["Raisonnement"],
  ["Attention"],
  ["Fonctions", "exécutives"],
  ["Vitesse", "de traitement"]
];
const MODULES_N = [["Mémoire et", "compréhension", "verbales"], ["Mémoire et", "attention visuo-", "spatiales"], ["Raisonnement"], ["Attention"], ["Fonctions", "exécutives"], ["Vitesse", "de traitement"]];
const BILAN = [0.55, 0.8, 0.85, 0.25, 0.7, 0.2]; // plus c'est bas, plus la performance est faible
const ERF = [true, false, false, true, false, true];
const CHOSEN = [3, 5];

/** Un module : retenu (plein) ou mis de côté quand le choix est fait. */
function Module({ t, i, x, y, w, h, lines, badge }: { t: number; i: number; x: number; y: number; w: number; h: number; lines: string[]; badge: "gauche" | "haut" }) {
  const choose = fade(t, recosModules.steps[3].at + 0.4, 0.8);
  const chosen = CHOSEN.includes(i);
  const on = chosen && choose > 0.5;
  const tx = badge === "gauche" ? x + w / 2 + 18 : x + w / 2;
  const ty = badge === "gauche" ? y + h / 2 + 6 - (lines.length - 1) * 11 : y + h / 2 + 12 - (lines.length - 1) * 11;
  return (
    <g opacity={chosen ? 1 : net(1 - choose)}>
      <rect x={x} y={y} width={w} height={h} rx={10} className={`f-card f-card--${on ? "plein ton-fig1" : "contour ton-neutre"}`} />
      <Txt x={tx} y={ty} title invert={on} lines={lines} />
      <Num x={badge === "gauche" ? x + 22 : x + w / 2} y={badge === "gauche" ? y + h / 2 : y} n={i + 1} tone={on ? "fig1" : "neutre"} />
    </g>
  );
}

/** Le bilan d'un module : une colonne, et son numéro. */
function Column({ t, i, x, y, w, h }: { t: number; i: number; x: number; y: number; w: number; h: number }) {
  const v = BILAN[i];
  const grow = fade(t, recosModules.steps[1].at + 0.5 + i * 0.25, 0.8);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className="f-jauge" />
      <rect x={x} y={y + h - h * v * grow} width={w} height={h * v * grow} rx={4} className={`f-card f-card--plein ton-${v < 0.4 ? "fig3" : "fig4"}`} />
      <Txt x={x + w / 2} y={y + h + 22} muted>
        {i + 1}
      </Txt>
    </g>
  );
}

/** La gêne au quotidien d'un module, repérée par l'ERF. */
function Erf({ t, i, x, y, w, h }: { t: number; i: number; x: number; y: number; w: number; h: number }) {
  const v = ERF[i];
  return (
    <g opacity={fade(t, recosModules.steps[2].at + 0.4 + i * 0.25, 0.4)}>
      <rect x={x} y={y} width={w} height={h} rx={6} className={`f-card f-card--${v ? "plein ton-fig3" : "contour ton-neutre"}`} />
      <Txt x={x + w / 2} y={y + h / 2 + 7} size={19} title invert={v}>
        {v ? "!" : "–"}
      </Txt>
      <Txt x={x + w / 2} y={y + h + 22} muted>
        {i + 1}
      </Txt>
    </g>
  );
}

function Legend({ x, y, tone, label }: { x: number; y: number; tone: "fig3" | "fig4"; label: string }) {
  return (
    <>
      <rect x={x} y={y - 13} width={14} height={14} rx={3} className={`f-card f-card--plein ton-${tone}`} />
      <Txt x={x + 22} y={y} anchor="start" muted>
        {label}
      </Txt>
    </>
  );
}

const PROGRAMME = ["exercices papier-crayon", "logiciel", "tâches à domicile"];

function Wide({ t }: { t: number }) {
  const s = recosModules.steps;
  return (
    <>
      {MODULES.map((m, i) => (
        <Module key={m[0]} t={t} i={i} x={1 + (i % 3) * 231} y={1 + Math.floor(i / 3) * 72} w={216} h={62} lines={m} badge="gauche" />
      ))}
      <g opacity={fade(t, s[1].at, 0.6)}>
        <Txt x={0} y={174} bold anchor="start">
          Bilan : performance par module
        </Txt>
        {BILAN.map((_, i) => (
          <Column key={i} t={t} i={i} x={4 + i * 46} y={188} w={32} h={72} />
        ))}
        <Legend x={4} y={310} tone="fig3" label="faible" />
        <Legend x={104} y={310} tone="fig4" label="dans la norme" />
      </g>
      <g opacity={fade(t, s[2].at, 0.6)}>
        <Txt x={352} y={174} bold anchor="start">
          ERF : gêne au quotidien
        </Txt>
        {ERF.map((_, i) => (
          <Erf key={i} t={t} i={i} x={354 + i * 54} y={188} w={36} h={36} />
        ))}
        <Txt x={352} y={280} anchor="start" muted lines={["! difficulté repérée", "– pas de difficulté"]} />
      </g>
      <Txt x={678} y={310} anchor="end" muted italic>
        profil fictif
      </Txt>
      <g opacity={fade(t, s[4].at + 0.3, 0.6)}>
        <Txt x={0} y={340} bold anchor="start">
          Le programme retenu :
        </Txt>
        {[[16, 240], [280, 140], [444, 220]].map(([x, w], i) => (
          <Card key={PROGRAMME[i]} x={x} y={352} w={w} h={36} tone="fig1" titleSize={17} title={[PROGRAMME[i]]} />
        ))}
      </g>
    </>
  );
}

/* Téléphone : les modules sur deux colonnes ; bilan et ERF côte à côte ; le programme en bas. */
function Narrow({ t }: { t: number }) {
  const s = recosModules.steps;
  return (
    <>
      {MODULES_N.map((m, i) => (
        <Module key={m[0] + m[1]} t={t} i={i} x={1 + (i % 2) * 150} y={16 + Math.floor(i / 2) * 116} w={144} h={98} lines={m} badge="haut" />
      ))}
      <g opacity={fade(t, s[1].at, 0.6)}>
        <Txt x={0} y={382} bold anchor="start" lines={["Bilan :", "performance"]} />
        {BILAN.map((_, i) => (
          <Column key={i} t={t} i={i} x={2 + i * 23} y={418} w={17} h={60} />
        ))}
        <Legend x={2} y={530} tone="fig3" label="faible" />
        <Legend x={2} y={556} tone="fig4" label="dans la norme" />
      </g>
      <g opacity={fade(t, s[2].at, 0.6)}>
        <Txt x={158} y={382} bold anchor="start" lines={["ERF : gêne", "au quotidien"]} />
        {ERF.map((_, i) => (
          <Erf key={i} t={t} i={i} x={158 + i * 23} y={442} w={20} h={36} />
        ))}
        <Txt x={158} y={530} anchor="start" muted lines={["! difficulté", "repérée", "– pas de", "difficulté"]} />
      </g>
      <g opacity={fade(t, s[4].at + 0.3, 0.6)}>
        <Txt x={0} y={636} bold anchor="start">
          Le programme retenu :
        </Txt>
        {[270, 130, 210].map((w, i) => (
          <Card key={PROGRAMME[i]} x={1} y={648 + i * 42} w={w} h={36} tone="fig1" titleSize={17} title={[PROGRAMME[i]]} />
        ))}
      </g>
      <Txt x={294} y={714} anchor="end" muted italic lines={["profil", "fictif"]} />
    </>
  );
}

export const recosModules: Scene = {
  id: "recos-modules",
  title: "RECOS : choisir les modules à travailler",
  desc: "Six modules. Le bilan neuropsychologique montre des performances faibles en attention et en vitesse de traitement ; l’ERF repère des difficultés au quotidien dans ces mêmes domaines et pour la mémoire verbale. Avec la personne, on retient les modules attention et vitesse de traitement, travaillés par des exercices papier-crayon, un logiciel et des tâches à domicile. Profil fictif.",
  w: 680,
  h: 390,
  duration: 30,
  steps: [
    { at: 0, title: "Six modules", caption: "RECOS propose six modules : mémoire et compréhension verbales, mémoire et attention visuo-spatiales, raisonnement, attention, fonctions exécutives, vitesse de traitement." },
    { at: 5.5, title: "Le bilan", caption: "Le bilan neuropsychologique situe les performances dans chaque domaine (profil fictif)." },
    { at: 11, title: "L’ERF", caption: "L’ERF explore les mêmes domaines dans la vie quotidienne : où les difficultés se voient-elles ?" },
    { at: 17, title: "Choisir ensemble", caption: "On retient les modules où bilan et quotidien convergent, et que la personne veut travailler." },
    { at: 23, title: "Le programme", caption: "Exercices papier-crayon, logiciel et tâches à domicile ; environ trois à quatre mois, deux séances par semaine." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 770, Frame: Narrow }
};
