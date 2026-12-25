import { Badge, Glyph, Label, ease, fade, prog, lerp } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 2 : les cinq stades d'Andresen, un chemin rarement en ligne droite. */
const P0: [number, number] = [40, 236];
const P1: [number, number] = [236, 238];
const P2: [number, number] = [318, 54];
const P3: [number, number] = [520, 46];
const bez = (u: number): [number, number] => {
  const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u ** 2, d = u ** 3;
  return [a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0], a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1]];
};
const STAGES = [
  { u: 0.02, name: "Moratoire", gist: "retrait, impasse", pos: "below" },
  { u: 0.3, name: "Conscience", gist: "une vie meilleure est possible", pos: "below" },
  { u: 0.52, name: "Préparation", gist: "faire le point, s’informer", pos: "left" },
  { u: 0.74, name: "Reconstruction", gist: "se fixer des objectifs", pos: "left" },
  { u: 0.98, name: "Croissance", gist: "une vie pleine", pos: "below" }
];
/* Les quatre processus : trois courts sur une ligne, le plus long en dessous */
const PROCESSES = [
  { label: "retrouver l’espoir", x: 20, y: 338, w: 160 },
  { label: "redéfinir son identité", x: 190, y: 338, w: 184 },
  { label: "trouver un sens", x: 384, y: 338, w: 156 },
  { label: "prendre la responsabilité de son rétablissement", x: 100, y: 374, w: 360 }
];

export const stadesRetablissement: Scene = {
  id: "stades-retablissement",
  title: "Un chemin par étapes, rarement en ligne droite",
  desc: "Une route qui monte de gauche à droite, jalonnée de cinq stades : moratoire, conscience, préparation, reconstruction, croissance. Un retour en arrière de la reconstruction vers la préparation montre que les allers-retours sont fréquents. Quatre processus accompagnent tout le chemin : retrouver l’espoir, redéfinir son identité, trouver un sens, prendre la responsabilité de son rétablissement.",
  w: 560,
  h: 412,
  duration: 33,
  steps: [
    { at: 0, title: "Moratoire", caption: "Retrait, sentiment de perte et d’impasse, confusion. On propose d’abord présence, espoir et sécurité." },
    { at: 5.5, title: "Conscience", caption: "Une première lueur : une vie meilleure semble possible, et l’on existe au-delà de la maladie." },
    { at: 10.5, title: "Préparation", caption: "Faire le point sur ses forces et ses difficultés, s’informer, commencer à travailler des compétences." },
    { at: 15.5, title: "Reconstruction", caption: "Construire une identité positive, se fixer des objectifs qui ont du sens, reprendre le contrôle : projets, emploi, formation." },
    { at: 21, title: "Un pas en arrière", caption: "Les allers-retours entre stades sont fréquents et ne sont pas des échecs." },
    { at: 27, title: "Croissance", caption: "Vivre une vie pleine, faire face aux difficultés, être confiant dans sa capacité à rebondir." }
  ],
  Frame({ t }) {
    const s = stadesRetablissement.steps;
    const cur = stepIndex(stadesRetablissement, t);
    // position du voyageur sur la route
    let u = STAGES[0].u;
    for (let i = 1; i < 4; i++) u = lerp(u, STAGES[i].u, ease(prog(t, s[i].at, 1.6)));
    const back = ease(prog(t, s[4].at + 0.4, 1.6));
    const again = ease(prog(t, s[4].at + 3, 1.6));
    u = lerp(lerp(u, STAGES[2].u, back), STAGES[3].u, again);
    u = lerp(u, STAGES[4].u, ease(prog(t, s[5].at, 2)));
    const [px, py] = bez(u);
    let d = "";
    for (let i = 0; i <= 60; i++) {
      const [x, y] = bez(i / 60);
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return (
      <>
        <path d={d} className="fig-road" strokeWidth={22} strokeLinecap="round" />
        <path d={d} className="fig-stroke fig-yellow" strokeWidth={4} strokeDasharray="2 10" />
        {STAGES.map((st, i) => {
          const [x, y] = bez(st.u);
          const on = fade(t, s[i < 4 ? i : 5].at, 0.6);
          const active = (i === cur && i < 4) || (i === 4 && cur === 5) || (cur === 4 && i === (again > 0.5 ? 3 : 2));
          return (
            <g key={st.name} opacity={0.25 + 0.75 * on}>
              <Badge x={x} y={y} n={i + 1} r={13} tone={active ? "yellow" : "ink"} />
              <Label x={st.pos === "left" ? x - 22 : x + (i === 0 ? -8 : 0)} y={st.pos === "left" ? y - 14 : y + 34} size={16} weight={700} anchor={st.pos === "left" ? "end" : i === 0 ? "start" : i === 4 ? "end" : "middle"}>
                {st.name}
              </Label>
              <Label x={st.pos === "left" ? x - 22 : x + (i === 0 ? -8 : 0)} y={st.pos === "left" ? y + 4 : y + 52} size={13} muted anchor={st.pos === "left" ? "end" : i === 0 ? "start" : i === 4 ? "end" : "middle"}>
                {st.gist}
              </Label>
            </g>
          );
        })}
        {/* le retour en arrière */}
        <g opacity={fade(t, s[4].at + 0.4, 0.5) * (1 - fade(t, s[5].at + 2, 0.8) * 0.6)}>
          <Label x={bez(0.63)[0] + 40} y={bez(0.63)[1] + 30} size={14} weight={700} anchor="start" lines={["un pas en arrière :", "pas un échec"]} />
        </g>
        <g transform={`translate(${px.toFixed(1)} ${(py - 26).toFixed(1)})`}>
          <Glyph shape="triangle" x={0} y={0} size={28} tone="yellow" />
        </g>
        {/* les quatre processus, tout au long du chemin */}
        <g opacity={fade(t, 0.8, 0.8)}>
          <Label x={20} y={326} size={14} anchor="start" muted>
            Tout au long du chemin, quatre processus :
          </Label>
          {PROCESSES.map((p) => (
            <g key={p.label}>
              <rect x={p.x} y={p.y} width={p.w} height={28} rx={14} className="fig-box fig-yellow" strokeWidth={1.4} />
              <Label x={p.x + p.w / 2} y={p.y + 19} size={13.5} weight={700}>
                {p.label}
              </Label>
            </g>
          ))}
        </g>
      </>
    );
  }
};

/* Téléphone : le chemin monte en lacets, chaque stade nommé à droite ; les processus en dessous. */
const NODES: [number, number][] = [
  [34, 352],
  [58, 272],
  [34, 192],
  [58, 112],
  [40, 30]
];
function onPath(u: number): [number, number] {
  const us = STAGES.map((st) => st.u);
  if (u <= us[0]) return NODES[0];
  for (let i = 0; i < 4; i++) {
    if (u <= us[i + 1]) {
      const p = (u - us[i]) / (us[i + 1] - us[i]);
      return [lerp(NODES[i][0], NODES[i + 1][0], p), lerp(NODES[i][1], NODES[i + 1][1], p)];
    }
  }
  return NODES[4];
}
const GISTS_N = [["retrait, impasse"], ["une vie meilleure", "est possible"], ["faire le point,", "s’informer"], ["se fixer des objectifs"], ["une vie pleine"]];
const PROC_N = [
  { label: ["retrouver l’espoir"], y: 444, h: 34 },
  { label: ["trouver un sens"], y: 484, h: 34 },
  { label: ["redéfinir son identité"], y: 524, h: 34 },
  { label: ["prendre la responsabilité", "de son rétablissement"], y: 564, h: 54 }
];
function NarrowFrame({ t }: { t: number }) {
  const s = stadesRetablissement.steps;
  const cur = stepIndex(stadesRetablissement, t);
  let u = STAGES[0].u;
  for (let i = 1; i < 4; i++) u = lerp(u, STAGES[i].u, ease(prog(t, s[i].at, 1.6)));
  const back = ease(prog(t, s[4].at + 0.4, 1.6));
  const again = ease(prog(t, s[4].at + 3, 1.6));
  u = lerp(lerp(u, STAGES[2].u, back), STAGES[3].u, again);
  u = lerp(u, STAGES[4].u, ease(prog(t, s[5].at, 2)));
  const [px, py] = onPath(u);
  const d = NODES.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <>
      <path d={d} className="fig-road" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} className="fig-stroke fig-yellow" strokeWidth={4} strokeDasharray="2 10" />
      {STAGES.map((st, i) => {
        const [x, y] = NODES[i];
        const on = fade(t, s[i < 4 ? i : 5].at, 0.6);
        const active = (i === cur && i < 4) || (i === 4 && cur === 5) || (cur === 4 && i === (again > 0.5 ? 3 : 2));
        return (
          <g key={st.name} opacity={0.25 + 0.75 * on}>
            <Badge x={x} y={y} n={i + 1} r={13} tone={active ? "yellow" : "ink"} />
            <Label x={94} y={y - 4} size={18} weight={700} anchor="start">
              {st.name}
            </Label>
            <Label x={94} y={y + 19} muted anchor="start" lines={GISTS_N[i]} />
          </g>
        );
      })}
      <g opacity={fade(t, s[4].at + 0.4, 0.5) * (1 - fade(t, s[5].at + 2, 0.8) * 0.6)}>
        <Label x={320} y={155} weight={700} anchor="end" lines={["un pas en arrière :", "pas un échec"]} />
      </g>
      <Glyph shape="triangle" x={px + 24} y={py - 4} size={22} tone="yellow" />
      <g opacity={fade(t, 0.8, 0.8)}>
        <Label x={0} y={408} anchor="start" muted lines={["Tout au long du chemin,", "quatre processus :"]} />
        {PROC_N.map((p) => (
          <g key={p.label.join(" ")}>
            <rect x={0} y={p.y} width={280} height={p.h} rx={17} className="fig-box fig-yellow" strokeWidth={1.4} />
            <Label x={140} y={p.y + 23} weight={700} lines={p.label} />
          </g>
        ))}
      </g>
    </>
  );
}
stadesRetablissement.narrow = { w: 320, h: 624, Frame: NarrowFrame };
