import { normalCdf } from "../../lib/stats";
import { Card, curvePath, ease, lerp, net, normalPdf, prog, Txt } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 10 : ce que veut dire une taille d'effet, avec la probabilité de supériorité Φ(d / √2). */
const DS = [0, 0.2, 0.3, 0.5, 0.8];
const DOM: [number, number] = [-3.4, 4.2];
const RANGE: [number, number] = [0, 0.42];
const fr = (v: number, n = 1) => v.toFixed(n).replace(".", ",");
/* Repères de taille d'effet et l'étape qui les montre. */
const MARKS = [
  { name: "petit", d: 0.2, step: 1 },
  { name: "moyen", d: 0.5, step: 3 },
  { name: "grand", d: 0.8, step: 4 }
];

/** La taille d'effet à l'instant t et les deux cloches dans le cadre donné. */
function curves(t: number, box: [number, number, number, number]) {
  const s = tailleEffet.steps;
  let d = DS[0];
  for (let i = 1; i < DS.length; i++) d = lerp(d, DS[i], ease(prog(t, s[i].at, 1.6)));
  const ctl = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, box, 140, true);
  const trt = curvePath((x) => normalPdf(x, d, 1), DOM, RANGE, box, 140, true);
  const { sx, sy } = ctl;
  const base = sy(0);
  const dessin = (
    <>
      <path d={ctl.d} className="f-aire ton-fig2" />
      <path d={trt.d} className="f-aire ton-fig1" />
      <line x1={box[0]} y1={base} x2={box[0] + box[2]} y2={base} className="f-axe" />
      <line x1={sx(0)} y1={base} x2={sx(0)} y2={sy(0.4)} className="f-repere ton-fig2" />
      <line x1={sx(d)} y1={base} x2={sx(d)} y2={sy(0.4)} className="f-repere ton-fig1" />
    </>
  );
  return { d, superiority: `${Math.round(normalCdf(d / Math.SQRT2) * 100)} %`, sx, sy, base, dessin };
}

/** Les trois repères : celui de l'étape est plein, les précédents pâles. */
function Marks({ t, x, y, w, h, gap }: { t: number; x: number; y: number; w: number; h: number; gap: number }) {
  const cur = stepIndex(tailleEffet, t);
  return (
    <>
      {MARKS.map((m, i) => (
        <Card key={m.name} x={x + i * (w + gap)} y={y} w={w} h={h} tone={cur >= m.step ? "fig1" : "neutre"} variant={cur === m.step ? "plein" : cur > m.step ? "pale" : "contour"} titleSize={17} title={[`${m.name} ${fr(m.d)}`]} opacity={net(cur >= m.step ? 1 : 0)} />
      ))}
    </>
  );
}

function Wide({ t }: { t: number }) {
  const { d, superiority, sx, sy, base, dessin } = curves(t, [20, 110, 640, 190]);
  return (
    <>
      {dessin}
      <g className="f-halo">
        <Txt x={sx(0) - 12} y={sy(0.36)} bold anchor="end" tone="fig2">
          groupe témoin
        </Txt>
        <Txt x={sx(d) + 12} y={sy(0.36)} bold anchor="start" tone="fig1">
          groupe traité
        </Txt>
      </g>
      <Txt x={660} y={base + 22} anchor="end" muted>
        meilleur résultat →
      </Txt>
      <Txt x={0} y={18} anchor="start" muted lines={["taille d’effet,", "en écarts-types"]} />
      <Txt x={0} y={88} size={40} title anchor="start">
        {`d = ${fr(d, 2)}`}
      </Txt>
      <Txt x={680} y={18} anchor="end" muted lines={["chances qu’une personne traitée", "fasse mieux qu’une personne témoin"]} />
      <Txt x={680} y={88} size={40} title anchor="end">
        {superiority}
      </Txt>
      <Marks t={t} x={164} y={328} w={112} h={32} gap={8} />
    </>
  );
}

/* Téléphone : les deux lectures en haut, côte à côte, les courbes en dessous. */
function Narrow({ t }: { t: number }) {
  const { d, superiority, sx, sy, base, dessin } = curves(t, [0, 196, 296, 130]);
  return (
    <>
      <Txt x={0} y={18} anchor="start" muted lines={["taille d’effet,", "en écarts-types"]} />
      <Txt x={0} y={88} size={28} title anchor="start">
        {`d = ${fr(d, 2)}`}
      </Txt>
      <Txt x={296} y={18} anchor="end" muted lines={["chances que", "le traité fasse", "mieux que", "le témoin"]} />
      <Txt x={296} y={122} size={28} title anchor="end">
        {superiority}
      </Txt>
      {dessin}
      <g className="f-halo">
        <Txt x={sx(0) - 8} y={sy(0.42) - 30} bold anchor="end" tone="fig2" lines={["groupe", "témoin"]} />
        <Txt x={sx(d) + 8} y={sy(0.42) - 30} bold anchor="start" tone="fig1" lines={["groupe", "traité"]} />
      </g>
      <Txt x={296} y={base + 22} anchor="end" muted>
        meilleur résultat →
      </Txt>
      <Marks t={t} x={1} y={364} w={94} h={34} gap={6} />
    </>
  );
}

export const tailleEffet: Scene = {
  id: "taille-effet",
  title: "Lire une taille d’effet",
  desc: "Deux courbes en cloche : le groupe témoin et le groupe traité. Le groupe traité se décale vers la droite pour d égal à 0,2, 0,3, 0,5 puis 0,8. La probabilité qu’une personne du groupe traité ait un meilleur résultat qu’une personne du groupe témoin passe de 50 % à environ 56, 58, 64 puis 71 %.",
  w: 680,
  h: 362,
  duration: 29,
  steps: [
    { at: 0, title: "Aucun effet", caption: "Quand d = 0, les deux groupes se superposent : une personne traitée a une chance sur deux d’avoir un meilleur résultat qu’une personne témoin." },
    { at: 5, title: "Petit effet", caption: "d = 0,2 : un décalage d’un cinquième d’écart-type. Les courbes se chevauchent encore presque entièrement." },
    { at: 10.5, title: "d = 0,3", caption: "Environ 58 % : un effet modeste, mais qui peut être précieux sur un critère important, sans effet indésirable." },
    { at: 16, title: "Effet moyen", caption: "d = 0,5 : environ 64 % de chances que la personne traitée fasse mieux que la personne témoin." },
    { at: 21.5, title: "Grand effet", caption: "d = 0,8 : environ 71 %. Même pour un grand effet, les groupes se chevauchent : les seuils sont des repères, pas des verdicts." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 402, Frame: Narrow }
};
