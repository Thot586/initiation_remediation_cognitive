import { Badge, Box, fade, Label } from "../kit";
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
const BILAN = [0.55, 0.8, 0.85, 0.25, 0.7, 0.2]; // plus c'est bas, plus la performance est faible
const ERF = [true, false, false, true, false, true];
const CHOSEN = [3, 5];
const col = (i: number) => 10 + (i % 3) * 182;
const row = (i: number) => 14 + Math.floor(i / 3) * 74;

export const recosModules: Scene = {
  id: "recos-modules",
  title: "RECOS : choisir les modules à travailler",
  desc: "Six modules. Le bilan neuropsychologique montre des performances faibles en attention et en vitesse de traitement ; l’ERF repère des difficultés au quotidien dans ces mêmes domaines et pour la mémoire verbale. Avec la personne, on retient les modules attention et vitesse de traitement, travaillés par des exercices papier-crayon, un logiciel et des tâches à domicile. Profil fictif.",
  w: 560,
  h: 384,
  duration: 30,
  steps: [
    { at: 0, title: "Six modules", caption: "RECOS propose six modules : mémoire et compréhension verbales, mémoire et attention visuo-spatiales, raisonnement, attention, fonctions exécutives, vitesse de traitement." },
    { at: 5.5, title: "Le bilan", caption: "Le bilan neuropsychologique situe les performances dans chaque domaine (profil fictif)." },
    { at: 11, title: "L’ERF", caption: "L’ERF explore les mêmes domaines dans la vie quotidienne : où les difficultés se voient-elles ?" },
    { at: 17, title: "Choisir ensemble", caption: "On retient les modules où bilan et quotidien convergent, et que la personne veut travailler." },
    { at: 23, title: "Le programme", caption: "Exercices papier-crayon, logiciel et tâches à domicile ; environ trois à quatre mois, deux séances par semaine." }
  ],
  Frame({ t }) {
    const s = recosModules.steps;
    const choose = fade(t, s[3].at + 0.4, 0.8);
    return (
      <>
        {MODULES.map((m, i) => {
          const chosen = CHOSEN.includes(i);
          const dim = choose * (chosen ? 0 : 0.6);
          return (
            <g key={i} opacity={fade(t, i * 0.4, 0.6) * (1 - dim)}>
              <Box x={col(i)} y={row(i)} w={172} h={62} tone={chosen && choose > 0.5 ? "violet" : "plain"} strong={chosen && choose > 0.5} title={m} size={14.5} />
              <Badge x={col(i) + 4} y={row(i) + 4} n={i + 1} r={11} tone={chosen && choose > 0.5 ? "violet" : "ink"} />
            </g>
          );
        })}
        {/* bilan */}
        <g opacity={fade(t, s[1].at, 0.6)}>
          <Label x={10} y={186} size={14} weight={700} anchor="start">
            Bilan : performance par module
          </Label>
          {BILAN.map((v, i) => {
            const grow = fade(t, s[1].at + 0.5 + i * 0.25, 0.8);
            const low = v < 0.4;
            return (
              <g key={i}>
                <rect x={14 + i * 44} y={196} width={30} height={70} rx={4} className="fig-grid" />
                <rect x={14 + i * 44} y={266 - 70 * v * grow} width={30} height={70 * v * grow} rx={4} className={`fig-fill fig-${low ? "before" : "after"}`} />
                <Label x={29 + i * 44} y={284} size={12.5} muted>
                  {i + 1}
                </Label>
              </g>
            );
          })}
        </g>
        {/* ERF */}
        <g opacity={fade(t, s[2].at, 0.6)}>
          <Label x={300} y={186} size={14} weight={700} anchor="start">
            ERF : gêne au quotidien
          </Label>
          {ERF.map((v, i) => (
            <g key={i} opacity={fade(t, s[2].at + 0.4 + i * 0.25, 0.4)}>
              <rect x={304 + i * 42} y={198} width={34} height={34} rx={8} className={`fig-box fig-${v ? "red" : "plain"}`} strokeWidth={1.6} />
              <Label x={321 + i * 42} y={221} size={15} weight={700}>
                {v ? "!" : "–"}
              </Label>
              <Label x={321 + i * 42} y={252} size={12.5} muted>
                {i + 1}
              </Label>
            </g>
          ))}
        </g>
        {/* légendes */}
        <g opacity={fade(t, s[1].at + 1, 0.6)}>
          <rect x={14} y={296} width={12} height={12} rx={3} className="fig-fill fig-before" strokeWidth={1.4} />
          <Label x={32} y={307} size={12.5} anchor="start" muted>
            faible
          </Label>
          <rect x={92} y={296} width={12} height={12} rx={3} className="fig-fill fig-after" strokeWidth={1.4} />
          <Label x={110} y={307} size={12.5} anchor="start" muted>
            dans la norme
          </Label>
        </g>
        <g opacity={fade(t, s[2].at + 1, 0.6)}>
          <Label x={304} y={282} size={12.5} anchor="start" muted lines={["! difficulté repérée", "– pas de difficulté"]} />
        </g>
        <Label x={550} y={307} size={12.5} anchor="end" muted italic>
          profil fictif
        </Label>
        {/* programme */}
        <g opacity={fade(t, s[4].at + 0.3, 0.6)}>
          <Label x={10} y={336} size={13.5} weight={700} anchor="start">
            Le programme retenu :
          </Label>
          {["exercices papier-crayon", "logiciel", "tâches à domicile"].map((l, i) => (
            <g key={l}>
              <rect x={10 + i * 182} y={346} width={172} height={30} rx={15} className="fig-box fig-violet" strokeWidth={1.4} />
              <Label x={96 + i * 182} y={366} size={13.5} weight={700}>
                {l}
              </Label>
            </g>
          ))}
        </g>
      </>
    );
  }
};

/* Téléphone : les modules sur deux colonnes ; bilan et ERF côte à côte ; le programme en bas. */
const MODULES_N = [["Mémoire et", "compréhension", "verbales"], ["Mémoire et", "attention visuo-", "spatiales"], ["Raisonnement"], ["Attention"], ["Fonctions", "exécutives"], ["Vitesse", "de traitement"]];
function NarrowFrame({ t }: { t: number }) {
  const s = recosModules.steps;
  const choose = fade(t, s[3].at + 0.4, 0.8);
  return (
    <>
      {MODULES_N.map((m, i) => {
        const chosen = CHOSEN.includes(i);
        const dim = choose * (chosen ? 0 : 0.6);
        const x = 6 + (i % 2) * 160;
        const y = 8 + Math.floor(i / 2) * 68;
        return (
          <g key={i} opacity={fade(t, i * 0.4, 0.6) * (1 - dim)}>
            <Box x={x} y={y} w={154} h={60} tone={chosen && choose > 0.5 ? "violet" : "plain"} strong={chosen && choose > 0.5} title={m} size={13.5} />
            <Badge x={x + 4} y={y + 4} n={i + 1} r={10} tone={chosen && choose > 0.5 ? "violet" : "ink"} />
          </g>
        );
      })}
      {/* bilan */}
      <g opacity={fade(t, s[1].at, 0.6)}>
        <Label x={0} y={234} size={13.5} weight={700} anchor="start" lines={["Bilan :", "performance"]} />
        {BILAN.map((v, i) => {
          const grow = fade(t, s[1].at + 0.5 + i * 0.25, 0.8);
          const low = v < 0.4;
          return (
            <g key={i}>
              <rect x={2 + i * 26} y={264} width={18} height={58} rx={4} className="fig-grid" />
              <rect x={2 + i * 26} y={322 - 58 * v * grow} width={18} height={58 * v * grow} rx={4} className={`fig-fill fig-${low ? "before" : "after"}`} />
              <Label x={11 + i * 26} y={340} size={13} muted>
                {i + 1}
              </Label>
            </g>
          );
        })}
        <rect x={2} y={352} width={12} height={12} rx={3} className="fig-fill fig-before" strokeWidth={1.4} />
        <Label x={20} y={363} size={13} anchor="start" muted>
          faible
        </Label>
        <rect x={2} y={372} width={12} height={12} rx={3} className="fig-fill fig-after" strokeWidth={1.4} />
        <Label x={20} y={383} size={13} anchor="start" muted>
          dans la norme
        </Label>
      </g>
      {/* ERF */}
      <g opacity={fade(t, s[2].at, 0.6)}>
        <Label x={168} y={234} size={13.5} weight={700} anchor="start" lines={["ERF : gêne", "au quotidien"]} />
        {ERF.map((v, i) => (
          <g key={i} opacity={fade(t, s[2].at + 0.4 + i * 0.25, 0.4)}>
            <rect x={168 + i * 26} y={290} width={22} height={30} rx={6} className={`fig-box fig-${v ? "red" : "plain"}`} strokeWidth={1.6} />
            <Label x={179 + i * 26} y={310} size={14} weight={700}>
              {v ? "!" : "–"}
            </Label>
            <Label x={179 + i * 26} y={340} size={13} muted>
              {i + 1}
            </Label>
          </g>
        ))}
        <Label x={168} y={363} size={13} anchor="start" muted lines={["! difficulté repérée", "– pas de difficulté"]} />
      </g>
      {/* programme */}
      <g opacity={fade(t, s[4].at + 0.3, 0.6)}>
        <Label x={0} y={414} size={13.5} weight={700} anchor="start">
          Le programme retenu :
        </Label>
        {[
          { l: "exercices papier-crayon", x: 0, y: 424, w: 200 },
          { l: "logiciel", x: 208, y: 424, w: 112 },
          { l: "tâches à domicile", x: 0, y: 460, w: 160 }
        ].map((p) => (
          <g key={p.l}>
            <rect x={p.x} y={p.y} width={p.w} height={30} rx={15} className="fig-box fig-violet" strokeWidth={1.4} />
            <Label x={p.x + p.w / 2} y={p.y + 20} size={13.5} weight={700}>
              {p.l}
            </Label>
          </g>
        ))}
      </g>
      <Label x={316} y={414} size={13} anchor="end" muted italic>
        profil fictif
      </Label>
    </>
  );
}
recosModules.narrow = { w: 320, h: 494, Frame: NarrowFrame };
