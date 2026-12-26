import { Card, cardH, Svg, type Tone } from "../kit";

/** Chapitre 3 : les quatre volets de l'évaluation, et le regard de la personne. */
const VOLETS: { tone: Tone; title: string; text: string[]; foot: string; narrow: string[]; texteEtroit?: string[] }[] = [
  { tone: "fig4", title: "Clinique", text: ["symptômes, traitements,", "santé physique"], foot: "psychiatre, psychologue, infirmier", narrow: ["psychiatre, psychologue,", "infirmier"] },
  { tone: "fig5", title: "Neuropsychologique", text: ["attention, mémoire,", "raisonnement, vitesse"], foot: "neuropsychologue", narrow: ["neuropsychologue"] },
  { tone: "fig2", title: "Fonctionnel", text: ["gestes du quotidien,", "autonomie, déplacements"], foot: "ergothérapeute, infirmier, éducateur", narrow: ["ergothérapeute,", "infirmier, éducateur"], texteEtroit: ["gestes du quotidien,", "autonomie"] },
  { tone: "fig1", title: "Social", text: ["logement, ressources,", "emploi, entourage"], foot: "assistant social, conseiller emploi", narrow: ["assistant social,", "conseiller emploi"] }
];
const CHERCHE = { title: ["On cherche"], text: ["capacités et difficultés,", "ressources et besoins"] };

export function QuatreVolets() {
  return (
    <Svg id="quatre-volets" h={446} narrow={{ h: narrowH, children: <Narrow /> }} title="Les quatre volets de l’évaluation" desc="Quatre volets autour de ce que l’on cherche, les capacités et les difficultés, les ressources et les besoins. Clinique : symptômes, traitements et santé physique, par le psychiatre, le psychologue et l’infirmier. Neuropsychologique : attention, mémoire, raisonnement et vitesse, par le neuropsychologue. Fonctionnel : gestes du quotidien et autonomie, par l’ergothérapeute, l’infirmier ou l’éducateur. Social : logement, ressources, emploi et entourage, par l’assistant de service social et le conseiller en insertion. En dessous, la personne évalue elle-même ses besoins, ses ressources et sa satisfaction, avec ELADEB, AERES et l’échelle de satisfaction.">
      <path d="M90 119 V165 H190 M590 119 V165 H490 M90 243 V197 H190 M590 243 V197 H490" className="f-lien" />
      {VOLETS.map((v, i) => (
        <Card key={v.title} x={i % 2 ? 350 : 0} y={i < 2 ? 0 : 243} w={330} h={119} tone={v.tone} title={[v.title]} text={v.text} foot={[v.foot]} />
      ))}
      <Card x={190} y={137} w={300} h={88} variant="contour" tone="fig1" {...CHERCHE} />
      <Card x={0} y={378} w={680} h={68} tone="fig1" variant="plein" title={["Et toujours, le regard de la personne"]} text={["ses besoins, ses ressources, sa satisfaction (ELADEB, AERES)"]} />
    </Svg>
  );
}

/** Téléphone : ce que l'on cherche, puis les quatre volets, puis le regard de la personne. */
const REGARD = { title: ["Et toujours, le regard", "de la personne"], text: ["ses besoins, ses ressources,", "sa satisfaction (ELADEB,", "AERES)"] };
const tete = cardH(CHERCHE);
const places = (() => {
  let y = tete + 12;
  return VOLETS.map((v) => {
    const top = y;
    const h = cardH({ title: [v.title], text: v.texteEtroit ?? v.text, foot: v.narrow });
    y += h + 8;
    return { v, top, h };
  });
})();
const fin = places[3].top + places[3].h + 14;
const narrowH = fin + cardH(REGARD);

function Narrow() {
  return (
    <>
      <path d={`M10 ${tete} V${places[3].top + places[3].h / 2} ${places.map((p) => `M10 ${p.top + p.h / 2} H22`).join(" ")}`} className="f-lien" />
      <Card x={0} y={0} w={296} variant="contour" tone="fig1" {...CHERCHE} />
      {places.map(({ v, top }) => (
        <Card key={v.title} x={20} y={top} w={276} tone={v.tone} title={[v.title]} text={v.texteEtroit ?? v.text} foot={v.narrow} />
      ))}
      <Card x={0} y={fin} w={296} tone="fig1" variant="plein" {...REGARD} />
    </>
  );
}
