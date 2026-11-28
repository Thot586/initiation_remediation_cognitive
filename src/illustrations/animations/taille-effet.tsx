import { normalCdf } from "../../lib/stats";
import { curvePath, ease, Label, lerp, normalPdf, prog } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 10 : ce que veut dire une taille d'effet, avec la probabilité de supériorité Φ(d / √2). */
const DS = [0, 0.2, 0.3, 0.5, 0.8];
const BOX: [number, number, number, number] = [20, 92, 520, 170];
const DOM: [number, number] = [-3.4, 4.2];
const RANGE: [number, number] = [0, 0.42];
const fr = (v: number, n = 1) => v.toFixed(n).replace(".", ",");

export const tailleEffet: Scene = {
  id: "taille-effet",
  title: "Lire une taille d’effet",
  desc: "Deux courbes en cloche : le groupe témoin et le groupe traité. Le groupe traité se décale vers la droite pour d égal à 0,2, 0,3, 0,5 puis 0,8. La probabilité qu’une personne du groupe traité ait un meilleur résultat qu’une personne du groupe témoin passe de 50 % à environ 56, 58, 64 puis 71 %.",
  w: 560,
  h: 312,
  duration: 29,
  steps: [
    { at: 0, title: "Aucun effet", caption: "Quand d = 0, les deux groupes se superposent : une personne traitée a une chance sur deux d’avoir un meilleur résultat qu’une personne témoin." },
    { at: 5, title: "Petit effet", caption: "d = 0,2 : un décalage d’un cinquième d’écart-type. Les courbes se chevauchent encore presque entièrement." },
    { at: 10.5, title: "d = 0,3", caption: "Environ 58 % : un effet modeste, mais qui peut être précieux sur un critère important, sans effet indésirable." },
    { at: 16, title: "Effet moyen", caption: "d = 0,5 : environ 64 % de chances que la personne traitée fasse mieux que la personne témoin." },
    { at: 21.5, title: "Grand effet", caption: "d = 0,8 : environ 71 %. Même pour un grand effet, les groupes se chevauchent : les seuils sont des repères, pas des verdicts." }
  ],
  Frame({ t }) {
    const s = tailleEffet.steps;
    const cur = stepIndex(tailleEffet, t);
    let d = DS[0];
    for (let i = 1; i < DS.length; i++) d = lerp(d, DS[i], ease(prog(t, s[i].at, 1.6)));
    const ps = normalCdf(d / Math.SQRT2);
    const ctl = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, BOX, 140, true);
    const trt = curvePath((x) => normalPdf(x, d, 1), DOM, RANGE, BOX, 140, true);
    const { sx, sy } = ctl;
    return (
      <>
        <path d={ctl.d} className="fig-fill fig-before" />
        <path d={trt.d} className="fig-fill fig-after" />
        <line x1={BOX[0]} y1={sy(0)} x2={BOX[0] + BOX[2]} y2={sy(0)} className="fig-line" />
        <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(0.4)} className="fig-line" strokeDasharray="5 4" />
        <line x1={sx(d)} y1={sy(0)} x2={sx(d)} y2={sy(0.4)} className="fig-stroke fig-after" strokeWidth={2} strokeDasharray="5 4" />
        <Label x={sx(0) - 12} y={sy(0.36)} size={14} weight={700} anchor="end">
          groupe témoin
        </Label>
        <Label x={sx(d) + 12} y={sy(0.36)} size={14} weight={700} anchor="start">
          groupe traité
        </Label>
        <Label x={BOX[0] + BOX[2]} y={sy(0) + 18} size={13} anchor="end" muted>
          meilleur résultat →
        </Label>
        {/* lecture */}
        <Label x={20} y={22} size={13.5} anchor="start" muted lines={["taille d’effet,", "en écarts-types"]} />
        <Label x={20} y={74} size={30} weight={700} anchor="start">
          d = {fr(d, 2)}
        </Label>
        <Label x={540} y={22} size={13.5} anchor="end" muted lines={["chances qu’une personne traitée", "fasse mieux qu’une personne témoin"]} />
        <Label x={540} y={74} size={30} weight={700} anchor="end">
          {Math.round(ps * 100)} %
        </Label>
        {/* échelle des repères */}
        {[0.2, 0.5, 0.8].map((v, i) => (
          <g key={v} opacity={cur >= [1, 3, 4][i] ? 1 : 0.35}>
            <rect x={150 + i * 90} y={284} width={80} height={22} rx={11} className={`fig-box fig-${cur === [1, 3, 4][i] ? "after" : "plain"}`} strokeWidth={1.4} />
            <Label x={190 + i * 90} y={300} size={12.5} weight={700}>
              {["petit", "moyen", "grand"][i]} {fr(v)}
            </Label>
          </g>
        ))}
      </>
    );
  }
};

/* Téléphone : les deux lectures en haut, côte à côte, les courbes en dessous. */
const BOXN: [number, number, number, number] = [0, 112, 320, 132];
function NarrowFrame({ t }: { t: number }) {
  const s = tailleEffet.steps;
  const cur = stepIndex(tailleEffet, t);
  let d = DS[0];
  for (let i = 1; i < DS.length; i++) d = lerp(d, DS[i], ease(prog(t, s[i].at, 1.6)));
  const ps = normalCdf(d / Math.SQRT2);
  const ctl = curvePath((x) => normalPdf(x, 0, 1), DOM, RANGE, BOXN, 120, true);
  const trt = curvePath((x) => normalPdf(x, d, 1), DOM, RANGE, BOXN, 120, true);
  const { sx, sy } = ctl;
  return (
    <>
      <Label x={0} y={14} size={13} anchor="start" muted lines={["taille d’effet,", "en écarts-types"]} />
      <Label x={0} y={68} size={26} weight={700} anchor="start">
        d = {fr(d, 2)}
      </Label>
      <Label x={320} y={14} size={13} anchor="end" muted lines={["chances que le traité", "fasse mieux que le témoin"]} />
      <Label x={320} y={68} size={26} weight={700} anchor="end">
        {Math.round(ps * 100)} %
      </Label>
      <path d={ctl.d} className="fig-fill fig-before" />
      <path d={trt.d} className="fig-fill fig-after" />
      <line x1={BOXN[0]} y1={sy(0)} x2={BOXN[0] + BOXN[2]} y2={sy(0)} className="fig-line" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(0.4)} className="fig-line" strokeDasharray="5 4" />
      <line x1={sx(d)} y1={sy(0)} x2={sx(d)} y2={sy(0.4)} className="fig-stroke fig-after" strokeWidth={2} strokeDasharray="5 4" />
      <g className="fig-halo">
        <Label x={sx(0) - 8} y={sy(0.43)} size={13.5} weight={700} anchor="end">
          groupe témoin
        </Label>
        <Label x={sx(d) + 8} y={sy(0.43)} size={13.5} weight={700} anchor="start">
          groupe traité
        </Label>
      </g>
      <Label x={320} y={sy(0) + 18} size={13} anchor="end" muted>
        meilleur résultat →
      </Label>
      {[0.2, 0.5, 0.8].map((v, i) => (
        <g key={v} opacity={cur >= [1, 3, 4][i] ? 1 : 0.35}>
          <rect x={6 + i * 106} y={288} width={98} height={26} rx={13} className={`fig-box fig-${cur === [1, 3, 4][i] ? "after" : "plain"}`} strokeWidth={1.4} />
          <Label x={55 + i * 106} y={306} size={13} weight={700}>
            {["petit", "moyen", "grand"][i]} {fr(v)}
          </Label>
        </g>
      ))}
    </>
  );
}
tailleEffet.narrow = { w: 320, h: 320, Frame: NarrowFrame };
