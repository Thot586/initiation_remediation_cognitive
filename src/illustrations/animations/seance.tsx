import { fade, Label, prog, r2 } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 12 : une séance type d'environ une heure, en cinq temps (durées indicatives). */
const PARTS = [
  { name: "Retour sur la tâche", min: 10, tone: "blue" },
  { name: "Rappel des objectifs", min: 5, tone: "yellow" },
  { name: "Exercices et stratégies", min: 30, tone: "violet" },
  { name: "Lien avec la vie réelle", min: 10, tone: "green" },
  { name: "Nouvelle tâche", min: 5, tone: "red" }
];
const C: [number, number] = [160, 170];
const R1 = 128;
const R0 = 74;
function arc(a0: number, a1: number) {
  const p = (r: number, a: number) => [C[0] + r * Math.sin(a), C[1] - r * Math.cos(a)].map((v) => v.toFixed(1)).join(" ");
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(R1, a0)} A${R1} ${R1} 0 ${large} 1 ${p(R1, a1)} L${p(R0, a1)} A${R0} ${R0} 0 ${large} 0 ${p(R0, a0)} Z`;
}

export const seance: Scene = {
  id: "seance",
  title: "Une séance type, en cinq temps",
  desc: "Un cadran d’une heure qui se remplit : retour sur la tâche à domicile, 10 minutes ; rappel des objectifs, 5 minutes ; exercices avec stratégies et verbalisation, 30 minutes ; lien avec la vie réelle, 10 minutes ; nouvelle tâche, 5 minutes. Durées indicatives.",
  w: 560,
  h: 340,
  duration: 31,
  steps: [
    { at: 0, title: "Retour sur la tâche", caption: "Qu’est-ce qui a marché, qu’est-ce qui a été difficile ? Une tâche non faite se discute sans jugement : l’obstacle est une information précieuse." },
    { at: 6, title: "Rappel des objectifs", caption: "Relier la séance du jour aux objectifs de la personne." },
    { at: 11, title: "Exercices", caption: "Une difficulté juste au-dessus de ce que la personne réussit seule ; apprentissage sans erreur, verbalisation, questions métacognitives." },
    { at: 19, title: "Lien avec la vie réelle", caption: "« Où avez-vous déjà besoin de cette stratégie ? Quand pourrez-vous l’utiliser cette semaine ? »" },
    { at: 25, title: "Nouvelle tâche", caption: "Choisie ensemble, écrite, précise : quoi, quand, avec quelle stratégie." }
  ],
  Frame({ t }) {
    const s = seance.steps;
    const cur = stepIndex(seance, t);
    let acc = 0;
    let minutes = 0;
    const pieces = PARTS.map((p, i) => {
      const start = acc;
      acc += p.min;
      const k = prog(t, s[i].at + 0.2, Math.min(4.5, (i + 1 < s.length ? s[i + 1].at : seance.duration) - s[i].at - 1));
      minutes += p.min * k;
      const a0 = (start / 60) * 2 * Math.PI;
      const a1 = a0 + (p.min / 60) * 2 * Math.PI * Math.max(0.001, k);
      return { p, i, a0, a1, k };
    });
    return (
      <>
        <circle cx={C[0]} cy={C[1]} r={(R0 + R1) / 2} className="fig-grid" strokeWidth={R1 - R0} style={{ stroke: "var(--sunk)" }} />
        {pieces.map(({ p, i, a0, a1, k }) => k > 0 && <path key={p.name} d={arc(a0, a1)} className={`fig-box fig-${p.tone}${i === cur ? " is-strong" : ""}`} strokeWidth={i === cur ? 3 : 1.6} />)}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI;
          return <line key={i} x1={r2(C[0] + (R1 + 4) * Math.sin(a))} y1={r2(C[1] - (R1 + 4) * Math.cos(a))} x2={r2(C[0] + (R1 + 12) * Math.sin(a))} y2={r2(C[1] - (R1 + 12) * Math.cos(a))} className="fig-line" />;
        })}
        <Label x={C[0]} y={C[1] + 4} size={30} weight={700}>
          {Math.round(minutes)} min
        </Label>
        <Label x={C[0]} y={C[1] + 28} size={13} muted>
          sur une heure environ
        </Label>
        {PARTS.map((p, i) => {
          const y = 52 + i * 54;
          const active = i === cur;
          return (
            <g key={p.name} opacity={0.35 + 0.65 * fade(t, s[i].at, 0.5)}>
              <rect x={318} y={y - 20} width={232} height={42} rx={10} className={`fig-box fig-${active ? p.tone : "plain"}${active ? " is-strong" : ""}`} />
              <rect x={330} y={y - 7} width={14} height={14} rx={3} className={`fig-box fig-${p.tone}`} strokeWidth={1.2} style={{ fill: `var(--tk-${p.tone})` }} />
              <Label x={354} y={y + 6} size={14.5} weight={active ? 700 : 400} anchor="start">
                {p.name}
              </Label>
              <Label x={540} y={y + 6} size={14} weight={700} anchor="end">
                {p.min}′
              </Label>
            </g>
          );
        })}
      </>
    );
  }
};

/* Téléphone : le cadran en haut, la liste des cinq temps en dessous. */
const CN: [number, number] = [160, 112];
const RN1 = 104;
const RN0 = 60;
function arcN(a0: number, a1: number) {
  const p = (r: number, a: number) => [CN[0] + r * Math.sin(a), CN[1] - r * Math.cos(a)].map((v) => v.toFixed(1)).join(" ");
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(RN1, a0)} A${RN1} ${RN1} 0 ${large} 1 ${p(RN1, a1)} L${p(RN0, a1)} A${RN0} ${RN0} 0 ${large} 0 ${p(RN0, a0)} Z`;
}
function NarrowFrame({ t }: { t: number }) {
  const s = seance.steps;
  const cur = stepIndex(seance, t);
  let acc = 0;
  let minutes = 0;
  const pieces = PARTS.map((p, i) => {
    const start = acc;
    acc += p.min;
    const k = prog(t, s[i].at + 0.2, Math.min(4.5, (i + 1 < s.length ? s[i + 1].at : seance.duration) - s[i].at - 1));
    minutes += p.min * k;
    const a0 = (start / 60) * 2 * Math.PI;
    const a1 = a0 + (p.min / 60) * 2 * Math.PI * Math.max(0.001, k);
    return { p, i, a0, a1, k };
  });
  return (
    <>
      <circle cx={CN[0]} cy={CN[1]} r={(RN0 + RN1) / 2} className="fig-grid" strokeWidth={RN1 - RN0} style={{ stroke: "var(--sunk)" }} />
      {pieces.map(({ p, i, a0, a1, k }) => k > 0 && <path key={p.name} d={arcN(a0, a1)} className={`fig-box fig-${p.tone}${i === cur ? " is-strong" : ""}`} strokeWidth={i === cur ? 3 : 1.6} />)}
      <Label x={CN[0]} y={CN[1] + 4} size={26} weight={700}>
        {Math.round(minutes)} min
      </Label>
      <Label x={CN[0]} y={CN[1] + 24} size={13} muted>
        sur une heure
      </Label>
      {PARTS.map((p, i) => {
        const y = 248 + i * 40;
        const active = i === cur;
        return (
          <g key={p.name} opacity={0.35 + 0.65 * fade(t, s[i].at, 0.5)}>
            <rect x={0} y={y - 17} width={320} height={34} rx={10} className={`fig-box fig-${active ? p.tone : "plain"}${active ? " is-strong" : ""}`} />
            <rect x={12} y={y - 7} width={14} height={14} rx={3} className={`fig-box fig-${p.tone}`} strokeWidth={1.2} style={{ fill: `var(--tk-${p.tone})` }} />
            <Label x={36} y={y + 5} size={14.5} weight={active ? 700 : 400} anchor="start">
              {p.name}
            </Label>
            <Label x={308} y={y + 5} size={14} weight={700} anchor="end">
              {p.min}′
            </Label>
          </g>
        );
      })}
    </>
  );
}
seance.narrow = { w: 320, h: 440, Frame: NarrowFrame };
