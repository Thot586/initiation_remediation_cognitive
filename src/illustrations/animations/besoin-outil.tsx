import { Arrow, Badge, Box, fade, Label, boxH } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 4 : du besoin à l'outil, les cinq questions appliquées à l'exemple fictif de Mme L. (chapitre 3). */
const QUESTIONS = ["À quel objectif répond l’outil ?", "Que disent les études ?", "Qu’en pense la personne ?", "Avec quoi le combiner ?", "Comment saura-t-on que cela aide ?"];

export const besoinOutil: Scene = {
  id: "besoin-outil",
  title: "Choisir des outils avec Mme L., à partir de ses besoins",
  desc: "Cinq questions à gauche, et à droite le plan qui se construit : l’objectif de Mme L., retravailler auprès de personnes âgées à temps partiel ; deux outils aux preuves solides, l’emploi accompagné et la remédiation cognitive de l’attention et de la vitesse, choisis avec elle et menés en parallèle ; et ce que l’on regardera à la réévaluation.",
  w: 560,
  h: 402,
  duration: 32,
  steps: [
    { at: 0, title: "L’objectif", caption: "On part d’un objectif du plan de suivi, avec les mots de la personne : Mme L. veut retravailler auprès de personnes âgées, à temps partiel. Ses freins : lenteur, peur de ne pas tenir le rythme." },
    { at: 6.5, title: "Les études", caption: "On privilégie les outils dont l’effet est démontré sur le critère qui compte : l’emploi accompagné et la remédiation cognitive ont des preuves solides." },
    { at: 13, title: "L’avis de la personne", caption: "Format, horaires, lieu, envie : l’adhésion conditionne l’efficacité. Les choix se font avec Mme L." },
    { at: 19, title: "La combinaison", caption: "Remédiation cognitive et emploi accompagné se renforcent : on les mène en parallèle." },
    { at: 25, title: "Le critère", caption: "On prévoit dès le départ ce que l’on regardera à la réévaluation. Deux ou trois soins bien choisis valent mieux qu’un emploi du temps rempli." }
  ],
  Frame({ t }) {
    const s = besoinOutil.steps;
    const cur = stepIndex(besoinOutil, t);
    return (
      <>
        {/* les cinq questions */}
        {QUESTIONS.map((q, i) => {
          const y = 22 + i * 72;
          const active = i === cur;
          const done = i < cur || t >= besoinOutil.duration - 0.01;
          return (
            <g key={q} opacity={0.35 + 0.65 * fade(t, s[i].at, 0.5)}>
              <rect x={10} y={y} width={196} height={58} rx={12} className={`fig-box fig-${active ? "green" : "plain"}${active ? " is-strong" : ""}`} />
              <Badge x={10} y={y} n={done && !active ? "✓" : i + 1} r={12} tone={active || done ? "green" : "ink"} />
              <Label x={108} y={y + 26} size={14.5} weight={active ? 700 : 400} lines={q.length > 24 ? [q.slice(0, q.lastIndexOf(" ", 22)), q.slice(q.lastIndexOf(" ", 22) + 1)] : [q]} />
            </g>
          );
        })}
        <Arrow from={[212, 51]} to={[236, 51]} progress={fade(t, 0.3, 0.6)} />
        {/* le plan de Mme L. */}
        <g opacity={fade(t, 0.3, 0.7)}>
          <Box x={242} y={14} w={308} h={74} tone="red" strong title={["« Retravailler auprès de personnes", "âgées, à temps partiel. »"]} foot={["l’objectif de Mme L."]} size={15} />
          <Label x={396} y={106} size={13} muted>
            ses freins : lenteur, peur de ne pas tenir le rythme
          </Label>
        </g>
        <g opacity={fade(t, s[1].at + 0.3, 0.7)}>
          <Box x={236} y={124} w={156} h={92} tone="blue" title={["Emploi", "accompagné"]} lines={["un emploi d’abord,", "un soutien ensuite"]} size={15} />
          <Box x={400} y={124} w={156} h={92} tone="violet" title={["Remédiation", "cognitive"]} lines={["attention, vitesse"]} size={15} />
        </g>
        {[242, 404].map((x, i) => (
          <g key={x} opacity={fade(t, s[1].at + 1.2 + i * 0.4, 0.5)}>
            <rect x={x + 18} y={226} width={110} height={24} rx={12} className="fig-box fig-green" strokeWidth={1.4} />
            <Label x={x + 73} y={243} size={12.5} weight={700}>
              preuves solides
            </Label>
          </g>
        ))}
        <g opacity={fade(t, s[2].at + 0.4, 0.6)}>
          <rect x={270} y={262} width={252} height={28} rx={14} className="fig-box fig-red" strokeWidth={1.4} />
          <Label x={396} y={281} size={13} weight={700}>
            choisi avec Mme L. : format, lieu
          </Label>
        </g>
        <g opacity={fade(t, s[3].at + 0.3, 0.6)}>
          <circle cx={396} cy={170} r={15} className="fig-box fig-plain" strokeWidth={2.4} />
          <Label x={396} y={177} size={20} weight={700}>
            +
          </Label>
        </g>
        <g opacity={fade(t, s[4].at + 0.3, 0.7)}>
          <Box x={232} y={304} w={326} h={66} dashed tone="plain" title={["À la réévaluation"]} lines={["reprise d’un poste ? lenteur moins gênante ?"]} size={15} />
        </g>
        <Label x={550} y={396} size={12.5} anchor="end" muted italic>
          Mme L. : cas fictif
        </Label>
      </>
    );
  }
};

/* Téléphone : les cinq questions en liste compacte, puis le plan de Mme L. qui se construit. */
function NarrowFrame({ t }: { t: number }) {
  const s = besoinOutil.steps;
  const cur = stepIndex(besoinOutil, t);
  const questions = [["À quel objectif répond", "l’outil ?"], ["Que disent les études ?"], ["Qu’en pense la personne ?"], ["Avec quoi le combiner ?"], ["Comment saura-t-on", "que cela aide ?"]];
  let haut = 0;
  const places = questions.map((lines) => {
    const y = haut;
    const h = lines.length * 22 + 14;
    haut += h + 4;
    return { lines, y, h };
  });
  const a = haut + 6;
  const b = a + boxH(3, 0, 3) + 12;
  const c = b + boxH(2, 2, 1) + 10;
  const d = c + 62;
  return (
    <>
      {places.map(({ lines, y, h }, i) => {
        const active = i === cur;
        const done = i < cur || t >= besoinOutil.duration - 0.01;
        return (
          <g key={i} opacity={0.35 + 0.65 * fade(t, s[i].at, 0.5)}>
            <rect x={0} y={y} width={320} height={h} rx={10} className={`fig-box fig-${active ? "green" : "plain"}${active ? " is-strong" : ""}`} />
            <Badge x={18} y={y + h / 2} n={done && !active ? "✓" : i + 1} r={13} tone={active || done ? "green" : "ink"} />
            <Label x={38} y={y + 24} weight={active ? 700 : 400} anchor="start" lines={lines} />
          </g>
        );
      })}
      <g opacity={fade(t, 0.3, 0.7)}>
        <Box x={0} y={a} w={320} h={boxH(3, 0, 3)} tone="red" strong title={["« Retravailler auprès de", "personnes âgées,", "à temps partiel. »"]} foot={["Mme L. (cas fictif) ; ses", "freins : lenteur, peur de", "ne pas tenir le rythme"]} />
      </g>
      <g opacity={fade(t, s[1].at + 0.3, 0.7)}>
        <Box x={0} y={b} w={158} h={boxH(2, 2, 1)} tone="blue" title={["Emploi", "accompagné"]} foot={["preuves solides"]} />
        <Box x={162} y={b} w={158} h={boxH(2, 2, 1)} tone="violet" title={["Remédiation", "cognitive"]} lines={["attention,", "vitesse"]} foot={["preuves solides"]} />
      </g>
      <g opacity={fade(t, s[3].at + 0.3, 0.6)}>
        <circle cx={160} cy={b + 24} r={13} className="fig-box fig-plain" strokeWidth={2.4} />
        <Label x={160} y={b + 30} size={18} weight={700}>
          +
        </Label>
      </g>
      <g opacity={fade(t, s[2].at + 0.4, 0.6)}>
        <rect x={20} y={c} width={280} height={52} rx={26} className="fig-box fig-red" strokeWidth={1.4} />
        <Label x={160} y={c + 22} weight={700} lines={["choisi avec Mme L. :", "format, lieu"]} />
      </g>
      <g opacity={fade(t, s[4].at + 0.3, 0.7)}>
        <Box x={0} y={d} w={320} h={boxH(1, 2)} dashed tone="plain" title={["À la réévaluation"]} lines={["reprise d’un poste ?", "lenteur moins gênante ?"]} />
      </g>
    </>
  );
}
besoinOutil.narrow = { w: 320, h: 730, Frame: NarrowFrame };
