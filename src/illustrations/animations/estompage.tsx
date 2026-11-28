import { Arrow, Box, Glyph, Label, ease, fade, lerp, prog } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 8 : apprendre un trajet avec l'apprentissage sans erreur, l'étayage puis l'estompage, et la verbalisation. */
const ROUTE: [number, number][] = [
  [70, 268],
  [70, 150],
  [300, 150],
  [300, 70],
  [496, 70]
];
const SEG = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
const TOTAL = SEG.reduce((a, b) => a + b, 0);
function along(f: number): [number, number] {
  let d = f * TOTAL;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i]) {
      const p = d / SEG[i];
      return [lerp(ROUTE[i][0], ROUTE[i + 1][0], p), lerp(ROUTE[i][1], ROUTE[i + 1][1], p)];
    }
    d -= SEG[i];
  }
  return ROUTE[ROUTE.length - 1];
}
const LANDMARKS = [
  { x: 70, y: 150, name: "boulangerie", dx: 22, anchor: "start" as const },
  { x: 300, y: 150, name: "pharmacie", dx: 22, anchor: "start" as const }
];

export const estompage: Scene = {
  id: "estompage",
  title: "Apprendre un trajet sans erreur, puis retirer l’aide",
  desc: "Un trajet de la maison au centre, avec deux repères, la boulangerie et la pharmacie. D’abord toutes les flèches sont visibles et la personne est guidée sans erreur ; puis les flèches disparaissent, il reste les repères ; la personne verbalise sa stratégie, puis fait le trajet seule.",
  w: 560,
  h: 320,
  duration: 34,
  steps: [
    { at: 0, title: "Montrer et découper", caption: "Le thérapeute montre le trajet et découpe la tâche en étapes, avec des repères." },
    { at: 6, title: "Guider sans erreur", caption: "La personne refait le trajet avec toute l’aide nécessaire : elle produit la bonne réponse dès le départ. Les erreurs commises pendant l’apprentissage ont tendance à être retenues." },
    { at: 13, title: "Estomper", caption: "On retire l’aide progressivement, à mesure qu’elle réussit : il ne reste que les repères." },
    { at: 20, title: "Verbaliser", caption: "Dire ce que l’on fait : d’abord à voix haute, puis chuchoté, puis intérieurement. La stratégie devient une auto-instruction." },
    { at: 27, title: "Seule", caption: "La personne fait le trajet sans aide. On souligne précisément ce qui a été réussi." }
  ],
  Frame({ t }) {
    const s = estompage.steps;
    const cur = stepIndex(estompage, t);
    const arrows = 1 - fade(t, s[2].at + 0.3, 1.2);
    const labels = 1 - fade(t, s[4].at + 0.3, 1.2) * 0.75;
    // trajets successifs du voyageur
    const runs = [
      { start: s[1].at + 0.5, dur: 5 },
      { start: s[2].at + 1.8, dur: 4.5 },
      { start: s[3].at + 0.8, dur: 5 },
      { start: s[4].at + 0.8, dur: 4.5 }
    ];
    let f = 0;
    let visible = false;
    for (const r of runs) {
      if (t >= r.start) {
        f = ease(prog(t, r.start, r.dur));
        visible = true;
      }
    }
    const [px, py] = along(f);
    const d = ROUTE.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
    return (
      <>
        <path d={d} className="fig-road" strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
        {/* maison et centre */}
        <path d="M48 300 v-26 l22 -18 l22 18 v26z" className="fig-box fig-plain" />
        <Label x={70} y={316} size={13} weight={700}>
          maison
        </Label>
        <rect x={496} y={44} width={54} height={52} rx={8} className="fig-box fig-green" />
        <Label x={523} y={112} size={13} weight={700}>
          centre
        </Label>
        {/* repères */}
        {LANDMARKS.map((l) => (
          <g key={l.name}>
            <rect x={l.x - 13} y={l.y - 13} width={26} height={26} rx={6} className="fig-box fig-yellow" />
            <Label x={l.x + l.dx} y={l.y - 22} size={14} weight={700} anchor={l.anchor} opacity={labels}>
              {l.name}
            </Label>
          </g>
        ))}
        {/* flèches de guidage */}
        <g opacity={arrows * fade(t, 0.4, 0.8)}>
          <Arrow from={[70, 250]} to={[70, 176]} tone="blue" width={3} />
          <Arrow from={[96, 150]} to={[272, 150]} tone="blue" width={3} />
          <Arrow from={[300, 132]} to={[300, 92]} tone="blue" width={3} />
          <Arrow from={[322, 70]} to={[486, 70]} tone="blue" width={3} />
        </g>
        {/* validations sans erreur */}
        {[0.42, 0.78].map((k, i) => (
          <g key={k} opacity={fade(t, s[1].at + 0.5 + 5 * k, 0.4) * (1 - fade(t, s[2].at, 0.5))}>
            <circle cx={LANDMARKS[i].x + 26} cy={LANDMARKS[i].y + 26} r={11} className="fig-dot fig-green" />
            <path d={`M${LANDMARKS[i].x + 20} ${LANDMARKS[i].y + 26} l4 4 l8 -8`} className="fig-stroke fig-plain" strokeWidth={2.4} style={{ stroke: "var(--paper)" }} />
          </g>
        ))}
        {/* verbalisation */}
        <g opacity={fade(t, s[3].at + 0.4, 0.6) * (1 - fade(t, s[4].at, 0.6))}>
          <Box x={150} y={196} w={330} h={64} tone="plain" title={["« À la boulangerie, à droite ;", "à la pharmacie, je monte. »"]} size={15} r={24} />
        </g>
        <g opacity={fade(t, s[4].at + 0.6, 0.6)}>
          <Box x={150} y={204} w={250} h={44} tone="green" title={["Seule, sans aide"]} size={16} r={22} />
        </g>
        {visible && <Glyph shape="circle" x={px} y={py} size={22} tone="violet" />}
        <Label x={20} y={24} size={14} anchor="start" muted>
          aide du thérapeute :
        </Label>
        <rect x={20} y={32} width={160} height={10} rx={5} className="fig-grid" />
        {cur < 4 && <rect x={20} y={32} width={160 * (cur <= 1 ? 1 : cur === 2 ? 0.55 : 0.3)} height={10} rx={5} className="fig-fill fig-blue" />}
        <Label x={190} y={42} size={13} anchor="start" weight={700}>
          {cur <= 1 ? "toute l’aide" : cur === 2 ? "moins d’aide" : cur === 3 ? "un peu" : "aucune"}
        </Label>
      </>
    );
  }
};

/* Téléphone : le même trajet, redessiné en hauteur. */
const ROUTE_N: [number, number][] = [
  [40, 330],
  [40, 196],
  [178, 196],
  [178, 100],
  [282, 100]
];
const LANDMARKS_N = [
  { x: 40, y: 196, name: "boulangerie" },
  { x: 178, y: 196, name: "pharmacie" }
];
function alongN(f: number): [number, number] {
  const seg = ROUTE_N.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE_N[i][0], p[1] - ROUTE_N[i][1]));
  let d = f * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const p = d / seg[i];
      return [lerp(ROUTE_N[i][0], ROUTE_N[i + 1][0], p), lerp(ROUTE_N[i][1], ROUTE_N[i + 1][1], p)];
    }
    d -= seg[i];
  }
  return ROUTE_N[ROUTE_N.length - 1];
}
function NarrowFrame({ t }: { t: number }) {
  const s = estompage.steps;
  const cur = stepIndex(estompage, t);
  const arrows = 1 - fade(t, s[2].at + 0.3, 1.2);
  const labels = 1 - fade(t, s[4].at + 0.3, 1.2) * 0.75;
  const runs = [
    { start: s[1].at + 0.5, dur: 5 },
    { start: s[2].at + 1.8, dur: 4.5 },
    { start: s[3].at + 0.8, dur: 5 },
    { start: s[4].at + 0.8, dur: 4.5 }
  ];
  let f = 0;
  let visible = false;
  for (const r of runs) {
    if (t >= r.start) {
      f = ease(prog(t, r.start, r.dur));
      visible = true;
    }
  }
  const [px, py] = alongN(f);
  const d = ROUTE_N.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <>
      <Label x={0} y={16} size={13} anchor="start" muted>
        aide du thérapeute :
      </Label>
      <rect x={0} y={26} width={150} height={10} rx={5} className="fig-grid" />
      {cur < 4 && <rect x={0} y={26} width={150 * (cur <= 1 ? 1 : cur === 2 ? 0.55 : 0.3)} height={10} rx={5} className="fig-fill fig-blue" />}
      <Label x={160} y={36} size={13} anchor="start" weight={700}>
        {cur <= 1 ? "toute l’aide" : cur === 2 ? "moins d’aide" : cur === 3 ? "un peu" : "aucune"}
      </Label>
      <path d={d} className="fig-road" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M18 362 v-24 l22 -18 l22 18 v24z" className="fig-box fig-plain" />
      <Label x={76} y={360} size={13} weight={700} anchor="start">
        maison
      </Label>
      <rect x={268} y={76} width={50} height={48} rx={8} className="fig-box fig-green" />
      <Label x={293} y={142} size={13} weight={700}>
        centre
      </Label>
      {LANDMARKS_N.map((l) => (
        <g key={l.name}>
          <rect x={l.x - 12} y={l.y - 12} width={24} height={24} rx={6} className="fig-box fig-yellow" />
          <Label x={l.x + 20} y={l.y - 18} size={13.5} weight={700} anchor="start" opacity={labels}>
            {l.name}
          </Label>
        </g>
      ))}
      <g opacity={arrows * fade(t, 0.4, 0.8)}>
        <Arrow from={[40, 312]} to={[40, 222]} tone="blue" width={3} />
        <Arrow from={[64, 196]} to={[152, 196]} tone="blue" width={3} />
        <Arrow from={[178, 176]} to={[178, 124]} tone="blue" width={3} />
        <Arrow from={[200, 100]} to={[260, 100]} tone="blue" width={3} />
      </g>
      {[0.42, 0.78].map((k, i) => (
        <g key={k} opacity={fade(t, s[1].at + 0.5 + 5 * k, 0.4) * (1 - fade(t, s[2].at, 0.5))}>
          <circle cx={LANDMARKS_N[i].x + 24} cy={LANDMARKS_N[i].y + 24} r={10} className="fig-dot fig-green" />
          <path d={`M${LANDMARKS_N[i].x + 18} ${LANDMARKS_N[i].y + 24} l4 4 l8 -8`} className="fig-stroke fig-plain" strokeWidth={2.4} style={{ stroke: "var(--paper)" }} />
        </g>
      ))}
      <g opacity={fade(t, s[3].at + 0.4, 0.6) * (1 - fade(t, s[4].at, 0.6))}>
        <Box x={76} y={236} w={244} h={62} tone="plain" title={["« À la boulangerie, à droite ;", "à la pharmacie, je monte. »"]} size={14} r={20} />
      </g>
      <g opacity={fade(t, s[4].at + 0.6, 0.6)}>
        <Box x={96} y={246} w={200} h={42} tone="green" title={["Seule, sans aide"]} size={15} r={21} />
      </g>
      {visible && <Glyph shape="circle" x={px} y={py} size={20} tone="violet" />}
    </>
  );
}
estompage.narrow = { w: 320, h: 372, Frame: NarrowFrame };
