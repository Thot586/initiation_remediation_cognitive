import { Arrow, Box, ease, fade, Label, prog, boxH } from "../kit";
import type { Scene } from "./types";

/* Chapitre 11 : lire un profil de scores z, avec le seuil de −1,65 et les ressources (profil fictif). */
const DOMAINS = [
  { name: "Vitesse de traitement", z: -2.1, goal: true },
  { name: "Attention", z: -1.8, goal: true },
  { name: "Mémoire verbale", z: -1.9, goal: false },
  { name: "Mémoire de travail", z: -1.2, goal: false },
  { name: "Fonctions exécutives", z: -0.4, goal: false },
  { name: "Cognition sociale", z: 0.2, goal: false }
];
const X0 = 404; // position de z = 0
const K = 72; // unités par écart-type
const zx = (z: number) => X0 + z * K;

export const lireProfil: Scene = {
  id: "lire-profil",
  title: "Lire un profil, pas un score",
  desc: "Six barres de scores z. Le seuil de moins 1,65 sépare trois scores déficitaires, vitesse de traitement, attention et mémoire verbale. Les fonctions exécutives et la cognition sociale sont des ressources. L’objectif de la personne, tenir un poste à mi-temps, est relié à la vitesse et à l’attention. Profil fictif.",
  w: 560,
  h: 360,
  duration: 28,
  steps: [
    { at: 0, title: "Le profil", caption: "Chaque barre situe une fonction par rapport à une population de référence de même âge : 0 est la moyenne, −1 un écart-type en dessous." },
    { at: 6, title: "Le seuil", caption: "Un seuil souvent retenu pour parler de déficit est z ≤ −1,65, environ le 5ᵉ percentile ; d’autres équipes utilisent −2." },
    { at: 12, title: "Les ressources", caption: "Les fonctions préservées sont des points d’appui pour les stratégies." },
    { at: 18, title: "Les objectifs", caption: "On relie le profil aux objectifs de la personne et aux répercussions au quotidien : on cible ce qui la freine, en s’appuyant sur ce qui marche." }
  ],
  Frame({ t }) {
    const s = lireProfil.steps;
    const thr = fade(t, s[1].at + 0.2, 0.8);
    const res = fade(t, s[2].at + 0.2, 0.8);
    const goal = fade(t, s[3].at + 0.3, 0.8);
    return (
      <>
        {[-3, -2, -1, 0, 1].map((z) => (
          <g key={z}>
            <line x1={zx(z)} y1={20} x2={zx(z)} y2={300} className="fig-grid" strokeWidth={z === 0 ? 2 : 1} />
            <Label x={zx(z)} y={318} size={13} muted>
              {z === 0 ? "0" : z > 0 ? `+${z}` : `−${-z}`}
            </Label>
          </g>
        ))}
        <Label x={zx(-1)} y={340} size={13} muted>
          score z
        </Label>
        {/* seuil */}
        <g opacity={thr}>
          <line x1={zx(-1.65)} y1={14} x2={zx(-1.65)} y2={302} className="fig-stroke fig-before" strokeWidth={2.4} strokeDasharray="6 5" />
          <g className="fig-halo">
            <Label x={zx(-1.65) - 6} y={14} size={13} weight={700} anchor="end">
              seuil de déficit : −1,65
            </Label>
          </g>
        </g>
        {DOMAINS.map((d, i) => {
          const y = 34 + i * 46;
          const grow = ease(prog(t, 0.6 + i * 0.4, 1.2));
          const x = zx(d.z * grow);
          const deficit = d.z <= -1.65;
          const resource = d.z > -1;
          const tone = deficit && thr > 0.5 ? "before" : resource && res > 0.5 ? "green" : "ink";
          const highlight = goal > 0.5 && d.goal;
          return (
            <g key={d.name} opacity={goal > 0.5 && !d.goal ? 0.45 + 0.55 * (1 - goal) : 1}>
              <Label x={10} y={y + 5} size={14} anchor="start" weight={highlight ? 700 : 400}>
                {d.name}
              </Label>
              <rect x={Math.min(x, X0)} y={y - 12} width={Math.abs(x - X0)} height={24} rx={4} className={`fig-fill fig-${tone}`} strokeWidth={highlight ? 3 : 2} />
            </g>
          );
        })}
        <g opacity={res}>
          <Label x={zx(0.35)} y={262} size={13} weight={700} anchor="start" lines={["ressources :", "points d’appui"]} />
        </g>
        <g opacity={goal}>
          <Box x={428} y={98} w={124} h={96} tone="red" strong title={["Objectif"]} lines={["« tenir un poste", "à mi-temps »"]} size={14.5} />
        </g>
        <Arrow from={[440, 96]} to={[X0 + 8, 36]} bend={14} tone="red" progress={prog(t, s[3].at + 1, 0.8)} />
        <Arrow from={[426, 120]} to={[X0 + 8, 82]} bend={10} tone="red" progress={prog(t, s[3].at + 1.4, 0.8)} />
        <Label x={550} y={352} size={12.5} anchor="end" muted italic>
          profil fictif
        </Label>
      </>
    );
  }
};

/* Téléphone : le nom de chaque fonction au-dessus de sa barre ; l'objectif en bas. */
const XN = 232;
const KN = 72;
const zn = (z: number) => XN + z * KN;
function NarrowFrame({ t }: { t: number }) {
  const s = lireProfil.steps;
  const thr = fade(t, s[1].at + 0.2, 0.8);
  const res = fade(t, s[2].at + 0.2, 0.8);
  const goal = fade(t, s[3].at + 0.3, 0.8);
  return (
    <>
      {[-3, -2, -1, 0, 1].map((z) => (
        <g key={z}>
          <line x1={zn(z)} y1={28} x2={zn(z)} y2={382} className="fig-grid" strokeWidth={z === 0 ? 2 : 1} />
          <Label x={zn(z)} y={402} size={13} muted>
            {z === 0 ? "0" : z > 0 ? `+${z}` : `−${-z}`}
          </Label>
        </g>
      ))}
      <Label x={zn(-1)} y={426} size={13} muted>
        score z
      </Label>
      <g opacity={thr}>
        <line x1={zn(-1.65)} y1={20} x2={zn(-1.65)} y2={384} className="fig-stroke fig-before" strokeWidth={2.4} strokeDasharray="6 5" />
        <Label x={zn(-1.65) - 6} y={15} size={13} weight={700} anchor="start">
          seuil de déficit : −1,65
        </Label>
      </g>
      {DOMAINS.map((d, i) => {
        const y = 44 + i * 58;
        const grow = ease(prog(t, 0.6 + i * 0.4, 1.2));
        const x = zn(d.z * grow);
        const deficit = d.z <= -1.65;
        const resource = d.z > -1;
        const tone = deficit && thr > 0.5 ? "before" : resource && res > 0.5 ? "green" : "ink";
        const highlight = goal > 0.5 && d.goal;
        const note = deficit ? { text: " : sous le seuil", o: thr } : resource ? { text: " : point d’appui", o: res } : null;
        return (
          <g key={d.name} opacity={goal > 0.5 && !d.goal ? 0.45 + 0.55 * (1 - goal) : 1}>
            <g className="fig-halo">
              <text x={2} y={y} fontSize={17} className="fig-text">
                <tspan fontWeight={highlight ? 700 : 400}>{d.name}</tspan>
                {note && (
                  <tspan className="fig-sub" opacity={note.o}>
                    {note.text}
                  </tspan>
                )}
              </text>
            </g>
            <rect x={Math.min(x, XN)} y={y + 9} width={Math.abs(x - XN)} height={20} rx={4} className={`fig-fill fig-${tone}`} strokeWidth={highlight ? 3 : 2} />
          </g>
        );
      })}
      <g opacity={goal}>
        <Box x={0} y={442} w={320} h={boxH(1, 4)} tone="red" strong title={["Objectif de la personne"]} lines={["« tenir un poste", "à mi-temps » :", "on cible la vitesse", "et l’attention"]} />
      </g>
      <Label x={316} y={592} size={13} anchor="end" muted italic>
        profil fictif
      </Label>
    </>
  );
}
lireProfil.narrow = { w: 320, h: 598, Frame: NarrowFrame };
