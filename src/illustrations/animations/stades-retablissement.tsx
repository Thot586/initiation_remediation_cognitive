import { Card, ease, fade, lerp, Num, prog, r2, Txt } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 2 : les cinq stades d'Andresen, un chemin rarement en ligne droite. */
type P = [number, number];
const P0: P = [30, 260];
const P1: P = [270, 260];
const P2: P = [380, 60];
const P3: P = [650, 50];
const bez = (u: number): P => {
  const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u ** 2, d = u ** 3;
  return [r2(a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0]), r2(a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1])];
};
const ROAD = Array.from({ length: 61 }, (_, i) => bez(i / 60))
  .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
  .join(" ");
/* Chaque stade : sa place sur la route, et l'ancrage de son nom (version large). */
const STAGES: { u: number; name: string; gist: string; x: number; y: number; anchor: "start" | "middle" | "end" }[] = [
  { u: 0.02, name: "Moratoire", gist: "retrait, impasse", x: 36, y: 302, anchor: "start" },
  { u: 0.3, name: "Conscience", gist: "une vie meilleure est possible", x: 234, y: 253, anchor: "middle" },
  { u: 0.52, name: "Préparation", gist: "faire le point, s’informer", x: 314, y: 128, anchor: "end" },
  { u: 0.74, name: "Reconstruction", gist: "se fixer des objectifs", x: 440, y: 60, anchor: "end" },
  { u: 0.98, name: "Croissance", gist: "une vie pleine", x: 660, y: 94, anchor: "end" }
];
const PROCESSES = [
  { label: "retrouver l’espoir", x: 55, y: 356, w: 176 },
  { label: "redéfinir son identité", x: 243, y: 356, w: 210 },
  { label: "trouver un sens", x: 465, y: 356, w: 160 },
  { label: "prendre la responsabilité de son rétablissement", x: 120, y: 398, w: 440 }
];

/** Où en est la personne à l'instant t : sa place sur la route et l'état de chaque stade. */
function journey(t: number) {
  const s = stadesRetablissement.steps;
  const cur = stepIndex(stadesRetablissement, t);
  let u = STAGES[0].u;
  for (let i = 1; i < 4; i++) u = lerp(u, STAGES[i].u, ease(prog(t, s[i].at, 1.6)));
  const back = ease(prog(t, s[4].at + 0.4, 1.6));
  const again = ease(prog(t, s[4].at + 3, 1.6));
  u = lerp(lerp(u, STAGES[2].u, back), STAGES[3].u, again);
  u = lerp(u, STAGES[4].u, ease(prog(t, s[5].at, 2)));
  const active = cur < 4 ? cur : cur === 4 ? (again > 0.5 ? 3 : 2) : 4;
  const reached = (i: number) => fade(t, s[i < 4 ? i : 5].at, 0.6);
  const note = fade(t, s[4].at + 0.4, 0.5) * (1 - fade(t, s[5].at + 2, 0.8) * 0.2);
  return { s, u, active, reached, note };
}

function Marker({ i, x, y, active, on }: { i: number; x: number; y: number; active: boolean; on: number }) {
  return <Num x={x} y={y} n={i + 1} tone={active ? "fig1" : "fig2"} off={!active && on < 0.5} />;
}

function Wide({ t }: { t: number }) {
  const { u, active, reached, note } = journey(t);
  const [px, py] = bez(u);
  return (
    <>
      <path d={ROAD} className="f-route" strokeWidth={24} />
      <path d={ROAD} className="f-tirets" />
      {STAGES.map((st, i) => {
        const [x, y] = bez(st.u);
        const on = reached(i);
        return (
          <g key={st.name}>
            <Marker i={i} x={x} y={y} active={i === active} on={on} />
            <g opacity={0.35 + 0.65 * on}>
              <Txt x={st.x} y={st.y} size={19} title anchor={st.anchor} tone={i === active ? "fig1" : undefined}>
                {st.name}
              </Txt>
              <Txt x={st.x} y={st.y + 22} muted anchor={st.anchor}>
                {st.gist}
              </Txt>
            </g>
          </g>
        );
      })}
      <circle cx={px} cy={py} r={21} className="f-anneau ton-fig1" />
      {/* le retour en arrière */}
      <Txt x={430} y={154} bold anchor="start" tone="fig3" opacity={note} lines={["un pas en arrière :", "pas un échec"]} />
      {/* les quatre processus, tout au long du chemin */}
      <Txt x={30} y={344} anchor="start" muted>
        Tout au long du chemin, quatre processus :
      </Txt>
      {PROCESSES.map((p) => (
        <Card key={p.label} x={p.x} y={p.y} w={p.w} h={34} tone="fig2" titleSize={17} title={[p.label]} />
      ))}
    </>
  );
}

/* Téléphone : le chemin monte en lacets, chaque stade nommé à droite ; les processus en dessous. */
const NODES: P[] = [
  [34, 372],
  [58, 290],
  [34, 204],
  [58, 100],
  [40, 26]
];
function onPath(u: number): P {
  const us = STAGES.map((st) => st.u);
  if (u <= us[0]) return NODES[0];
  for (let i = 0; i < 4; i++) {
    if (u <= us[i + 1]) {
      const p = (u - us[i]) / (us[i + 1] - us[i]);
      return [r2(lerp(NODES[i][0], NODES[i + 1][0], p)), r2(lerp(NODES[i][1], NODES[i + 1][1], p))];
    }
  }
  return NODES[4];
}
const GISTS_N = [["retrait, impasse"], ["une vie meilleure", "est possible"], ["faire le point,", "s’informer"], ["se fixer des objectifs"], ["une vie pleine"]];
const PROC_N = [
  { label: ["retrouver l’espoir"], y: 464, h: 34 },
  { label: ["trouver un sens"], y: 504, h: 34 },
  { label: ["redéfinir son identité"], y: 544, h: 34 },
  { label: ["prendre la responsabilité", "de son rétablissement"], y: 584, h: 56 }
];

function Narrow({ t }: { t: number }) {
  const { u, active, reached, note } = journey(t);
  const [px, py] = onPath(u);
  const d = NODES.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <>
      <path d={d} className="f-route" strokeWidth={22} />
      <path d={d} className="f-tirets" />
      {STAGES.map((st, i) => {
        const [x, y] = NODES[i];
        const on = reached(i);
        return (
          <g key={st.name}>
            <Marker i={i} x={x} y={y} active={i === active} on={on} />
            <g opacity={0.35 + 0.65 * on}>
              <Txt x={94} y={y - 4} size={19} title anchor="start" tone={i === active ? "fig1" : undefined}>
                {st.name}
              </Txt>
              <Txt x={94} y={y + 19} muted anchor="start" lines={GISTS_N[i]} />
            </g>
          </g>
        );
      })}
      <circle cx={px} cy={py} r={21} className="f-anneau ton-fig1" />
      <Txt x={296} y={150} bold anchor="end" tone="fig3" opacity={note} lines={["un pas en arrière :", "pas un échec"]} />
      <Txt x={0} y={428} anchor="start" muted lines={["Tout au long du chemin,", "quatre processus :"]} />
      {PROC_N.map((p) => (
        <Card key={p.label[0]} x={0} y={p.y} w={296} h={p.h} tone="fig2" titleSize={17} title={p.label} />
      ))}
    </>
  );
}

export const stadesRetablissement: Scene = {
  id: "stades-retablissement",
  title: "Un chemin par étapes, rarement en ligne droite",
  desc: "Une route qui monte de gauche à droite, jalonnée de cinq stades : moratoire, conscience, préparation, reconstruction, croissance. Un retour en arrière de la reconstruction vers la préparation montre que les allers-retours sont fréquents. Quatre processus accompagnent tout le chemin : retrouver l’espoir, redéfinir son identité, trouver un sens, prendre la responsabilité de son rétablissement.",
  w: 680,
  h: 436,
  duration: 33,
  steps: [
    { at: 0, title: "Moratoire", caption: "Retrait, sentiment de perte et d’impasse, confusion. On propose d’abord présence, espoir et sécurité." },
    { at: 5.5, title: "Conscience", caption: "Une première lueur : une vie meilleure semble possible, et l’on existe au-delà de la maladie." },
    { at: 10.5, title: "Préparation", caption: "Faire le point sur ses forces et ses difficultés, s’informer, commencer à travailler des compétences." },
    { at: 15.5, title: "Reconstruction", caption: "Construire une identité positive, se fixer des objectifs qui ont du sens, reprendre le contrôle : projets, emploi, formation." },
    { at: 21, title: "Un pas en arrière", caption: "Les allers-retours entre stades sont fréquents et ne sont pas des échecs." },
    { at: 27, title: "Croissance", caption: "Vivre une vie pleine, faire face aux difficultés, être confiant dans sa capacité à rebondir." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 640, Frame: Narrow }
};
