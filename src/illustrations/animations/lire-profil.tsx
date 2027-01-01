import { Card, cardH, fade, net, prog, r2, Txt, Wire, type Tone } from "../kit";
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
const Z = [-3, -2, -1, 0, 1];
const zl = (z: number) => (z === 0 ? "0" : z > 0 ? `+${z}` : `−${-z}`);
const SEUIL = "seuil de déficit : −1,65";

/** Ce que l'étape en cours met en évidence, barre par barre. */
function reading(t: number) {
  const s = lireProfil.steps;
  const thr = fade(t, s[1].at + 0.2, 0.8);
  const res = fade(t, s[2].at + 0.2, 0.8);
  const goal = fade(t, s[3].at + 0.3, 0.8);
  const bar = (d: (typeof DOMAINS)[number]) => {
    const deficit = d.z <= -1.65;
    const resource = d.z > -1;
    const tone: Tone = deficit && thr > 0.5 ? "fig3" : resource && res > 0.5 ? "fig1" : "neutre";
    return { deficit, resource, tone, strong: goal > 0.5 && d.goal, opacity: d.goal ? 1 : net(1 - goal) };
  };
  return { s, thr, res, goal, bar };
}

/** La barre d'un score, à partir de la moyenne. */
function Bar({ z, zx, y, h, tone, strong }: { z: number; zx: (z: number) => number; y: number; h: number; tone: Tone; strong: boolean }) {
  return <rect x={Math.min(zx(z), zx(0))} y={y} width={r2(Math.abs(zx(z) - zx(0)))} height={h} rx={3} className={`f-barre ton-${tone}`} strokeWidth={strong ? 4 : undefined} />;
}

const X = (z: number) => r2(410 + z * 68);

function Wide({ t }: { t: number }) {
  const { s, thr, res, goal, bar } = reading(t);
  return (
    <>
      {Z.map((z) => (
        <g key={z}>
          <line x1={X(z)} y1={30} x2={X(z)} y2={318} className={z === 0 ? "f-axe" : "f-filet"} />
          <Txt x={X(z)} y={340} muted>
            {zl(z)}
          </Txt>
        </g>
      ))}
      <Txt x={X(-1)} y={364} muted>
        score z
      </Txt>
      <g opacity={thr}>
        <line x1={X(-1.65)} y1={6} x2={X(-1.65)} y2={320} className="f-repere ton-fig3" />
        <Txt x={X(-1.65) - 8} y={18} bold anchor="end" tone="fig3">
          {SEUIL}
        </Txt>
      </g>
      {DOMAINS.map((d, i) => {
        const y = 46 + i * 48;
        const b = bar(d);
        return (
          <g key={d.name} opacity={b.opacity}>
            <Txt x={0} y={y + 6} anchor="start" bold={b.strong}>
              {d.name}
            </Txt>
            <Bar z={d.z} zx={X} y={y - 12} h={24} tone={b.tone} strong={b.strong} />
          </g>
        );
      })}
      <Txt x={440} y={262} bold anchor="start" tone="fig1" opacity={res} lines={["ressources :", "points d’appui"]} />
      <Card x={520} y={110} w={160} tone="fig1" variant="plein" title={["Objectif"]} text={["« tenir un poste", "à mi-temps »"]} opacity={goal} />
      <Wire pts={[[600, 108], [600, 46], [418, 46]]} tone="fig1" width={2.5} progress={prog(t, s[3].at + 1, 0.8)} />
      <Wire pts={[[518, 160], [496, 160], [496, 94], [418, 94]]} tone="fig1" width={2.5} progress={prog(t, s[3].at + 1.4, 0.8)} />
      <Txt x={678} y={364} anchor="end" muted italic>
        profil fictif
      </Txt>
    </>
  );
}

/* Téléphone : le nom de chaque fonction au-dessus de sa barre ; l'objectif en bas. */
const XN = (z: number) => r2(214 + z * 66);
const CIBLE = { title: ["Objectif de la personne"], text: ["« tenir un poste", "à mi-temps » :", "on cible la vitesse", "et l’attention"] };
const BAS = 52 + 5 * 58 + 36;

function Narrow({ t }: { t: number }) {
  const { thr, res, goal, bar } = reading(t);
  return (
    <>
      <g opacity={thr}>
        <Txt x={XN(-1.65) - 8} y={18} bold anchor="start" tone="fig3">
          {SEUIL}
        </Txt>
      </g>
      {DOMAINS.map((d, i) => {
        const y = 52 + i * 58;
        const b = bar(d);
        return (
          <g key={d.name} opacity={b.opacity}>
            {Z.map((z) => (
              <line key={z} x1={XN(z)} y1={y + 6} x2={XN(z)} y2={y + 34} className={z === 0 ? "f-axe" : "f-filet"} />
            ))}
            <line x1={XN(-1.65)} y1={y + 6} x2={XN(-1.65)} y2={y + 34} className="f-repere ton-fig3" opacity={thr} />
            <Txt x={1} y={y} anchor="start" tone={b.strong ? "fig1" : undefined}>
              {d.name}
            </Txt>
            {(b.deficit || b.resource) && (
              <Txt x={295} y={y} anchor="end" italic tone={b.deficit ? "fig3" : "fig1"} opacity={b.deficit ? thr : res}>
                {b.deficit ? "sous le seuil" : "point d’appui"}
              </Txt>
            )}
            <Bar z={d.z} zx={XN} y={y + 10} h={20} tone={b.tone} strong={b.strong} />
          </g>
        );
      })}
      {Z.map((z) => (
        <Txt key={z} x={XN(z)} y={BAS + 22} muted>
          {zl(z)}
        </Txt>
      ))}
      <Txt x={XN(-1)} y={BAS + 46} muted>
        score z
      </Txt>
      <Card x={0} y={BAS + 62} w={296} tone="fig1" variant="plein" {...CIBLE} opacity={goal} />
      <Txt x={294} y={BAS + 86 + cardH(CIBLE)} anchor="end" muted italic>
        profil fictif
      </Txt>
    </>
  );
}

export const lireProfil: Scene = {
  id: "lire-profil",
  title: "Lire le profil cognitif de la personne",
  desc: "Six barres de scores z. Le seuil de moins 1,65 sépare trois scores déficitaires, vitesse de traitement, attention et mémoire verbale. Les fonctions exécutives et la cognition sociale sont des ressources. L’objectif de la personne, tenir un poste à mi-temps, est relié à la vitesse et à l’attention. Profil fictif.",
  w: 680,
  h: 372,
  duration: 28,
  steps: [
    { at: 0, title: "Le profil", caption: "Chaque barre situe une fonction par rapport à une population de référence de même âge : 0 est la moyenne, −1 un écart-type en dessous." },
    { at: 6, title: "Le seuil", caption: "Un seuil souvent retenu pour parler de déficit est z ≤ −1,65, environ le 5ᵉ percentile ; d’autres équipes utilisent −2." },
    { at: 12, title: "Les ressources", caption: "Les fonctions préservées sont des points d’appui pour les stratégies." },
    { at: 18, title: "Les objectifs", caption: "On relie le profil aux objectifs de la personne et aux répercussions au quotidien : on cible ce qui la freine, en s’appuyant sur ce qui marche." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: BAS + 94 + cardH(CIBLE), Frame: Narrow }
};
