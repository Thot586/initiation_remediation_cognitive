import { prog, fade, r2, Txt, type Tone } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 12 : une séance type d'environ une heure, en cinq temps (durées indicatives). */
const PARTS: { name: string; min: number; tone: Tone }[] = [
  { name: "Retour sur la tâche", min: 10, tone: "fig4" },
  { name: "Rappel des objectifs", min: 5, tone: "fig2" },
  { name: "Exercices et stratégies", min: 30, tone: "fig1" },
  { name: "Lien avec la vie réelle", min: 10, tone: "fig5" },
  { name: "Nouvelle tâche", min: 5, tone: "fig2" }
];

type Ring = { cx: number; cy: number; r1: number; r0: number };
function arc({ cx, cy, r1, r0 }: Ring, a0: number, a1: number) {
  const p = (r: number, a: number) => `${(cx + r * Math.sin(a)).toFixed(1)} ${(cy - r * Math.cos(a)).toFixed(1)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
}

/** Le cadran d'une heure, qui se remplit temps après temps, et les minutes écoulées. */
function Dial({ t, ring, size, note }: { t: number; ring: Ring; size: 28 | 40; note: string[] }) {
  const s = seance.steps;
  let acc = 0;
  let minutes = 0;
  const pieces = PARTS.map((p, i) => {
    const a0 = (acc / 60) * 2 * Math.PI;
    acc += p.min;
    const k = prog(t, s[i].at + 0.2, Math.min(4.5, (i + 1 < s.length ? s[i + 1].at : seance.duration) - s[i].at - 1));
    minutes += p.min * k;
    const full = (p.min / 60) * 2 * Math.PI;
    return { p, a0, a1: a0 + full * k, end: a0 + full, k };
  });
  const { cx, cy, r1 } = ring;
  return (
    <>
      {pieces.map(({ p, a0, a1, end, k }) => (
        <g key={p.name}>
          <path d={arc(ring, a0, end)} className={`f-card f-card--pale f-secteur ton-${p.tone}`} />
          {k > 0 && <path d={arc(ring, a0, a1)} className={`f-card f-card--plein f-secteur ton-${p.tone}`} />}
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return <line key={i} x1={r2(cx + (r1 + 4) * Math.sin(a))} y1={r2(cy - (r1 + 4) * Math.cos(a))} x2={r2(cx + (r1 + 11) * Math.sin(a))} y2={r2(cy - (r1 + 11) * Math.cos(a))} className="f-axe" />;
      })}
      <Txt x={cx} y={cy - 2} size={size} title>
        {`${Math.round(minutes)} min`}
      </Txt>
      <Txt x={cx} y={cy + 32} muted lines={note} />
    </>
  );
}

/** Un temps de la séance dans la liste. */
function Row({ t, i, x, y, w, h }: { t: number; i: number; x: number; y: number; w: number; h: number }) {
  const p = PARTS[i];
  const active = i === stepIndex(seance, t);
  return (
    <g opacity={0.45 + 0.55 * fade(t, seance.steps[i].at, 0.5)}>
      <rect x={x} y={y} width={w} height={h} rx={10} className={`f-card f-card--${active ? `pale ton-${p.tone}` : "contour ton-neutre"}`} />
      {active && <rect x={x} y={y} width={w} height={h} rx={10} className={`f-actif ton-${p.tone}`} />}
      <rect x={x + 12} y={y + h / 2 - 7} width={14} height={14} rx={3} className={`f-card f-card--plein ton-${p.tone}`} />
      <Txt x={x + 36} y={y + h / 2 + 6} bold={active} anchor="start">
        {p.name}
      </Txt>
      <Txt x={x + w - 14} y={y + h / 2 + 6} bold anchor="end">
        {p.min}′
      </Txt>
    </g>
  );
}

function Wide({ t }: { t: number }) {
  return (
    <>
      <Dial t={t} ring={{ cx: 170, cy: 176, r1: 150, r0: 92 }} size={40} note={["sur une heure", "environ"]} />
      {PARTS.map((p, i) => (
        <Row key={p.name} t={t} i={i} x={360} y={34 + i * 58} w={318} h={48} />
      ))}
    </>
  );
}

/* Téléphone : le cadran en haut, la liste des cinq temps en dessous. */
function Narrow({ t }: { t: number }) {
  return (
    <>
      <Dial t={t} ring={{ cx: 148, cy: 130, r1: 116, r0: 72 }} size={28} note={["sur une", "heure"]} />
      {PARTS.map((p, i) => (
        <Row key={p.name} t={t} i={i} x={1} y={270 + i * 48} w={294} h={40} />
      ))}
    </>
  );
}

export const seance: Scene = {
  id: "seance",
  title: "Une séance type, en cinq temps",
  desc: "Un cadran d’une heure qui se remplit : retour sur la tâche à domicile, 10 minutes ; rappel des objectifs, 5 minutes ; exercices avec stratégies et verbalisation, 30 minutes ; lien avec la vie réelle, 10 minutes ; nouvelle tâche, 5 minutes. Durées indicatives.",
  w: 680,
  h: 350,
  duration: 31,
  steps: [
    { at: 0, title: "Retour sur la tâche", caption: "Qu’est-ce qui a marché, qu’est-ce qui a été difficile ? Une tâche non faite se discute sans jugement : l’obstacle est une information précieuse." },
    { at: 6, title: "Rappel des objectifs", caption: "Relier la séance du jour aux objectifs de la personne." },
    { at: 11, title: "Exercices", caption: "Une difficulté juste au-dessus de ce que la personne réussit seule ; apprentissage sans erreur, verbalisation, questions métacognitives." },
    { at: 19, title: "Lien avec la vie réelle", caption: "« Où avez-vous déjà besoin de cette stratégie ? Quand pourrez-vous l’utiliser cette semaine ? »" },
    { at: 25, title: "Nouvelle tâche", caption: "Choisie ensemble, écrite, précise : quoi, quand, avec quelle stratégie." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 504, Frame: Narrow }
};
