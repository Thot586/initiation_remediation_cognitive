import { Card, cardH, fade, Num, Txt, Wire } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 4 : du besoin à l'outil, les cinq questions appliquées à l'exemple fictif de Mme L. (chapitre 3). */
const QUESTIONS = [["À quel objectif", "répond l’outil ?"], ["Que disent les études ?"], ["Qu’en pense", "la personne ?"], ["Avec quoi", "le combiner ?"], ["Comment saura-t-on", "que cela aide ?"]];
const QUESTIONS_N = [["À quel objectif répond", "l’outil ?"], ["Que disent les études ?"], ["Qu’en pense la personne ?"], ["Avec quoi le combiner ?"], ["Comment saura-t-on", "que cela aide ?"]];
const REVUE = { title: ["À la réévaluation"], text: ["reprise d’un poste ?", "lenteur moins gênante ?"] };

/** Une question : en cours (cerclée), traitée (cochée) ou à venir. */
function Question({ t, i, lines, y, h, w }: { t: number; i: number; lines: string[]; y: number; h: number; w: number }) {
  const cur = stepIndex(besoinOutil, t);
  const active = i === cur && t < besoinOutil.duration - 0.01;
  const done = i < cur || t >= besoinOutil.duration - 0.01;
  return (
    <g opacity={0.45 + 0.55 * fade(t, besoinOutil.steps[i].at, 0.5)}>
      <rect x={1} y={y} width={w} height={h} rx={10} className={`f-card f-card--${active ? "pale ton-fig1" : "contour ton-neutre"}`} />
      {active && <rect x={1} y={y} width={w} height={h} rx={10} className="f-actif ton-fig1" />}
      <Num x={24} y={y + h / 2} n={done ? "✓" : i + 1} tone={active || done ? "fig1" : "neutre"} off={!active && !done} />
      <Txt x={48} y={y + h / 2 + 6 - (lines.length - 1) * 11} anchor="start" bold={active} lines={lines} />
    </g>
  );
}

/** Le signe « + » entre les deux outils. */
function Plus({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={14} className="f-card f-card--contour ton-fig1" />
      <Txt x={x} y={y + 8} size={22} title tone="fig1">
        +
      </Txt>
    </g>
  );
}

function Wide({ t }: { t: number }) {
  const s = besoinOutil.steps;
  const preuve = (i: number) => fade(t, s[1].at + 1.2 + i * 0.4, 0.5);
  return (
    <>
      {QUESTIONS.map((q, i) => (
        <Question key={q[0]} t={t} i={i} lines={q} y={i * 88} h={64} w={262} />
      ))}
      <Wire pts={[[266, 32], [296, 32]]} tone="fig1" />
      {/* le plan de Mme L. */}
      <Card x={300} y={0} w={380} h={102} tone="fig1" variant="plein" title={["« Retravailler auprès de personnes", "âgées, à temps partiel. »"]} foot={["l’objectif de Mme L."]} />
      <Txt x={490} y={124} muted lines={["ses freins : lenteur,", "peur de ne pas tenir le rythme"]} />
      <g opacity={fade(t, s[1].at + 0.3, 0.7)}>
        <Card x={300} y={158} w={170} h={149} tone="fig4" title={["Emploi", "accompagné"]} text={["un emploi d’abord,", "un soutien ensuite"]} top />
        <Card x={510} y={158} w={170} h={149} tone="fig5" title={["Remédiation", "cognitive"]} text={["attention, vitesse"]} top />
      </g>
      {[385, 595].map((x, i) => (
        <Txt key={x} x={x} y={292} italic bold tone={i ? "fig5" : "fig4"} opacity={preuve(i)}>
          preuves solides
        </Txt>
      ))}
      <Plus x={490} y={232} opacity={fade(t, s[3].at + 0.3, 0.6)} />
      <Card x={310} y={316} w={360} h={34} tone="fig1" titleSize={17} title={["choisi avec Mme L. : format, lieu"]} opacity={fade(t, s[2].at + 0.4, 0.6)} />
      <Card x={300} y={358} w={380} variant="tirets" {...REVUE} opacity={fade(t, s[4].at + 0.3, 0.7)} />
      <Txt x={0} y={450} anchor="start" muted italic>
        Mme L. : cas fictif
      </Txt>
    </>
  );
}

/* Téléphone : les cinq questions en liste, puis le plan de Mme L. qui se construit. */
const places = (() => {
  let y = 0;
  return QUESTIONS_N.map((lines) => {
    const place = { lines, y, h: lines.length * 22 + 18 };
    y += place.h + 6;
    return place;
  });
})();
const OBJECTIF = { title: ["« Retravailler auprès de", "personnes âgées,", "à temps partiel. »"], foot: ["Mme L. (cas fictif) ; ses", "freins : lenteur, peur de", "ne pas tenir le rythme"] };
const A = places[4].y + places[4].h + 14;
const B = A + cardH(OBJECTIF) + 12;
const OUTIL = cardH({ title: ["x", "x"], text: ["x", "x"], foot: ["x"] });
const C = B + OUTIL + 12;
const D = C + 66;

function Narrow({ t }: { t: number }) {
  const s = besoinOutil.steps;
  return (
    <>
      {places.map(({ lines, y, h }, i) => (
        <Question key={lines[0]} t={t} i={i} lines={lines} y={y + 1} h={h} w={294} />
      ))}
      <Card x={0} y={A} w={296} tone="fig1" variant="plein" {...OBJECTIF} />
      <g opacity={fade(t, s[1].at + 0.3, 0.7)}>
        <Card x={0} y={B} w={146} h={OUTIL} tone="fig4" title={["Emploi", "accompagné"]} foot={["preuves solides"]} />
        <Card x={150} y={B} w={146} h={OUTIL} tone="fig5" title={["Remédiation", "cognitive"]} text={["attention,", "vitesse"]} foot={["preuves solides"]} />
      </g>
      <Plus x={148} y={B + 24} opacity={fade(t, s[3].at + 0.3, 0.6)} />
      <Card x={0} y={C} w={296} h={56} tone="fig1" titleSize={17} title={["choisi avec Mme L. :", "format, lieu"]} opacity={fade(t, s[2].at + 0.4, 0.6)} />
      <Card x={0} y={D} w={296} variant="tirets" {...REVUE} opacity={fade(t, s[4].at + 0.3, 0.7)} />
    </>
  );
}

export const besoinOutil: Scene = {
  id: "besoin-outil",
  title: "Choisir des outils avec Mme L., à partir de ses besoins",
  desc: "Cinq questions à gauche, et à droite le plan qui se construit : l’objectif de Mme L., retravailler auprès de personnes âgées à temps partiel ; deux outils aux preuves solides, l’emploi accompagné et la remédiation cognitive de l’attention et de la vitesse, choisis avec elle et menés en parallèle ; et ce que l’on regardera à la réévaluation.",
  w: 680,
  h: 458,
  duration: 32,
  steps: [
    { at: 0, title: "L’objectif", caption: "On part d’un objectif du plan de suivi, avec les mots de la personne : Mme L. veut retravailler auprès de personnes âgées, à temps partiel. Ses freins : lenteur, peur de ne pas tenir le rythme." },
    { at: 6.5, title: "Les études", caption: "On privilégie les outils dont l’effet est démontré sur le critère qui compte : l’emploi accompagné et la remédiation cognitive ont des preuves solides." },
    { at: 13, title: "L’avis de la personne", caption: "Format, horaires, lieu, envie : l’adhésion conditionne l’efficacité. Les choix se font avec Mme L." },
    { at: 19, title: "La combinaison", caption: "Remédiation cognitive et emploi accompagné se renforcent : on les mène en parallèle." },
    { at: 25, title: "Le critère", caption: "On prévoit dès le départ ce que l’on regardera à la réévaluation. Deux ou trois soins bien choisis valent mieux qu’un emploi du temps rempli." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: D + cardH(REVUE) + 2, Frame: Narrow }
};
