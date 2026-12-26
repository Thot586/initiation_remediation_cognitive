import { Card, ease, fade, lerp, prog, r2, Txt, Wire, type Pt } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 8 : apprendre un trajet avec l'apprentissage sans erreur, l'étayage puis l'estompage, et la verbalisation. */
interface Plan {
  route: Pt[];
  /** boulangerie, pharmacie */
  marks: Pt[];
  /** flèches de guidage */
  help: Pt[][];
  road: number;
}
const WIDE: Plan = {
  route: [[80, 322], [80, 196], [360, 196], [360, 96], [596, 96]],
  marks: [[80, 196], [360, 196]],
  help: [[[80, 298], [80, 222]], [[106, 196], [334, 196]], [[360, 174], [360, 118]], [[386, 96], [582, 96]]],
  road: 28
};
const NARROW: Plan = {
  route: [[40, 322], [40, 196], [164, 196], [164, 100], [246, 100]],
  marks: [[40, 196], [164, 196]],
  help: [[[40, 298], [40, 222]], [[64, 196], [140, 196]], [[164, 174], [164, 122]], [[188, 100], [236, 100]]],
  road: 24
};
const NAMES = ["boulangerie", "pharmacie"];

function along(route: Pt[], f: number): Pt {
  const seg = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  let d = f * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const p = d / seg[i];
      return [r2(lerp(route[i][0], route[i + 1][0], p)), r2(lerp(route[i][1], route[i + 1][1], p))];
    }
    d -= seg[i];
  }
  return route[route.length - 1];
}

/** Ce qui est affiché à l'instant t : l'aide restante et l'avancée du trajet en cours. */
function moment(t: number) {
  const s = estompage.steps;
  const cur = stepIndex(estompage, t);
  const runs = [
    { start: s[1].at + 0.5, dur: 5 },
    { start: s[2].at + 1.8, dur: 4.5 },
    { start: s[3].at + 0.8, dur: 5 },
    { start: s[4].at + 0.8, dur: 4.5 }
  ];
  const run = runs.filter((r) => t >= r.start).pop();
  return {
    s,
    help: 1 - fade(t, s[2].at + 0.3, 1.2),
    names: 1 - fade(t, s[4].at + 0.3, 1.2) * 0.75,
    level: cur <= 1 ? 1 : cur === 2 ? 0.55 : cur === 3 ? 0.3 : 0,
    label: cur <= 1 ? "toute l’aide" : cur === 2 ? "moins d’aide" : cur === 3 ? "un peu" : "aucune",
    walked: run ? ease(prog(t, run.start, run.dur)) : null
  };
}

/** La jauge de l'aide du thérapeute. */
function Gauge({ w, level, label }: { w: number; level: number; label: string }) {
  return (
    <>
      <Txt x={0} y={18} anchor="start" muted>
        aide du thérapeute :
      </Txt>
      <rect x={0} y={30} width={w} height={12} rx={6} className="f-jauge" />
      {level > 0 && <rect x={0} y={30} width={w * level} height={12} rx={6} className="f-card f-card--plein ton-fig1" />}
      <Txt x={w + 12} y={42} anchor="start" bold>
        {label}
      </Txt>
    </>
  );
}

/** La route, la maison, le centre, les repères, les flèches, les validations. */
function Route({ t, plan }: { t: number; plan: Plan }) {
  const { s, help, names } = moment(t);
  const { route, marks, road } = plan;
  const [hx, hy] = route[0];
  const [ex, ey] = route[route.length - 1];
  const d = route.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <>
      <path d={d} className="f-route" strokeWidth={road} />
      <path d={d} className="f-tirets" />
      <path d={`M${hx - 22} ${hy + 42} v-26 l22 -18 l22 18 v26z`} className="f-card f-card--contour ton-neutre" />
      <Txt x={hx + 32} y={hy + 40} bold anchor="start">
        maison
      </Txt>
      <rect x={ex} y={ey - 26} width={50} height={52} rx={8} className="f-card f-card--plein ton-fig1" />
      <Txt x={ex + 25} y={ey + 48} bold>
        centre
      </Txt>
      {marks.map(([x, y], i) => (
        <g key={NAMES[i]}>
          <rect x={x - 13} y={y - 13} width={26} height={26} rx={6} className="f-card f-card--plein ton-fig2" />
          <Txt x={x + 20} y={y - 24} bold anchor="start" tone="fig2" opacity={names}>
            {NAMES[i]}
          </Txt>
        </g>
      ))}
      {plan.help.map((pts, i) => (
        <Wire key={i} pts={pts} tone="fig1" width={4} opacity={help} />
      ))}
      {[0.42, 0.78].map((k, i) => {
        const [x, y] = marks[i];
        return (
          <g key={k} opacity={fade(t, s[1].at + 0.5 + 5 * k, 0.4) * (1 - fade(t, s[2].at, 0.5))}>
            <circle cx={x + 26} cy={y + 26} r={11} className="f-point ton-fig1" />
            <path d={`M${x + 20} ${y + 26} l4 4 l8 -8`} className="f-coche" />
          </g>
        );
      })}
    </>
  );
}

/** La personne, sur le trajet. */
function Walker({ t, plan }: { t: number; plan: Plan }) {
  const { walked } = moment(t);
  if (walked === null) return null;
  const [x, y] = along(plan.route, walked);
  return (
    <g>
      <circle cx={x} cy={y} r={16} className="f-anneau ton-fig5" />
      <circle cx={x} cy={y} r={9} className="f-point ton-fig5" />
    </g>
  );
}

function Said({ t, x, y, w, lines, ok }: { t: number; x: number; y: number; w: number; lines: string[]; ok: [number, number, number] }) {
  const { s } = moment(t);
  return (
    <>
      <Card x={x} y={y} w={w} variant="contour" title={lines} opacity={fade(t, s[3].at + 0.4, 0.6) * (1 - fade(t, s[4].at, 0.6))} />
      <Card x={ok[0]} y={ok[1]} w={ok[2]} h={46} tone="fig1" variant="plein" title={["Seule, sans aide"]} opacity={fade(t, s[4].at + 0.6, 0.6)} />
    </>
  );
}

function Wide({ t }: { t: number }) {
  const { level, label } = moment(t);
  return (
    <>
      <Gauge w={180} level={level} label={label} />
      <Route t={t} plan={WIDE} />
      <Said t={t} x={180} y={240} w={380} lines={["« À la boulangerie, à droite ;", "à la pharmacie, je monte. »"]} ok={[180, 248, 260]} />
      <Walker t={t} plan={WIDE} />
    </>
  );
}

function Narrow({ t }: { t: number }) {
  const { level, label } = moment(t);
  return (
    <>
      <Gauge w={150} level={level} label={label} />
      <Route t={t} plan={NARROW} />
      <Said t={t} x={68} y={224} w={228} lines={["« À la boulangerie,", "à droite ; à la", "pharmacie, je monte. »"]} ok={[84, 244, 200]} />
      <Walker t={t} plan={NARROW} />
    </>
  );
}

export const estompage: Scene = {
  id: "estompage",
  title: "Apprendre un trajet sans erreur, puis retirer l’aide",
  desc: "Un trajet de la maison au centre, avec deux repères, la boulangerie et la pharmacie. D’abord toutes les flèches sont visibles et la personne est guidée sans erreur ; puis les flèches disparaissent, il reste les repères ; la personne verbalise sa stratégie, puis fait le trajet seule.",
  w: 680,
  h: 368,
  duration: 34,
  steps: [
    { at: 0, title: "Montrer et découper", caption: "Le thérapeute montre le trajet et découpe la tâche en étapes, avec des repères." },
    { at: 6, title: "Guider sans erreur", caption: "La personne refait le trajet avec toute l’aide nécessaire : elle produit la bonne réponse dès le départ. Les erreurs commises pendant l’apprentissage ont tendance à être retenues." },
    { at: 13, title: "Estomper", caption: "On retire l’aide progressivement, à mesure qu’elle réussit : il ne reste que les repères." },
    { at: 20, title: "Verbaliser", caption: "Dire ce que l’on fait : d’abord à voix haute, puis chuchoté, puis intérieurement. La stratégie devient une auto-instruction." },
    { at: 27, title: "Seule", caption: "La personne fait le trajet sans aide. On souligne précisément ce qui a été réussi." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 368, Frame: Narrow }
};
