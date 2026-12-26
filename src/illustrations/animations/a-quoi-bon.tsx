import { Card, ease, fade, lerp, prog, r2, Txt, Wire } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 5 : la progression de l'autostigmatisation (Corrigan) jusqu'à l'effet « à quoi bon », puis les leviers. */
const STEPS = [
  { name: ["Connaître"], gist: ["les", "stéréotypes"] },
  { name: ["Y croire"], gist: ["« c’est", "vrai »"] },
  { name: ["Se les", "appliquer"], gist: ["à soi"] },
  { name: ["Perdre", "confiance"], gist: ["en soi"] },
  { name: ["Renoncer"], gist: [] as string[] }
];
const SAID = ["« Je suis comme ça,", "moi aussi. »"];
const LEVERS = [["rencontrer", "des pairs"], ["travailler ses", "croyances"], ["préparer le", "dévoilement"]];
const LEVERS_N = ["rencontrer des pairs", "travailler ses croyances", "préparer le dévoilement"];

/** Où en est la descente à l'instant t, et ce qui est dit à côté. */
function descent(t: number) {
  const s = aQuoiBon.steps;
  const cur = stepIndex(aQuoiBon, t);
  let k = 0;
  for (let i = 1; i < 5; i++) k = lerp(k, i, ease(prog(t, s[i].at, 1.2)));
  return {
    s,
    k,
    active: Math.min(cur, 4),
    said: fade(t, s[2].at + 0.6, 0.5) * (1 - 0.6 * fade(t, s[4].at, 0.5)),
    give: fade(t, s[4].at + 0.6, 0.5),
    up: fade(t, s[5].at + 1, 0.5),
    lever: (i: number) => fade(t, s[5].at + 1.4 + i * 0.6, 0.5)
  };
}

/** Une marche : en cours (cerclée), descendue ou à venir. */
function Stair({ i, active, x, y, w, h }: { i: number; active: number; x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={6} className={`f-card f-card--${i <= active ? "pale ton-fig3" : "contour ton-neutre"}`} />
      {i === active && <rect x={x} y={y} width={w} height={h} rx={6} className="f-actif ton-fig3" />}
    </>
  );
}

function Marker({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={r2(x)} cy={r2(y)} r={r + 6} className="f-anneau ton-fig3" />
      <circle cx={r2(x)} cy={r2(y)} r={r} className="f-point ton-fig3" />
    </g>
  );
}

/* La première marche est plus large : le mot « stéréotypes » doit y tenir. */
const X = (i: number) => (i < 1 ? 1 + i * 105 : 16 + i * 90);
const Y = (i: number) => 72 + i * 46;

function Wide({ t }: { t: number }) {
  const { s, k, active, said, give, up, lever } = descent(t);
  return (
    <>
      <Txt x={0} y={20} bold anchor="start" muted>
        L’autostigmatisation, marche après marche
      </Txt>
      {STEPS.map((st, i) => {
        const x = X(i);
        const w = X(i + 1) - x - 1;
        const mid = x + w / 2;
        return (
          <g key={st.name[0]} opacity={0.45 + 0.55 * fade(t, s[i].at, 0.6)}>
            <Stair i={i} active={active} x={x} y={Y(i)} w={w} h={372 - Y(i)} />
            <Txt x={mid} y={Y(i) + 24} bold lines={st.name} />
            <Txt x={mid} y={Y(i) + 28 + st.name.length * 22} muted lines={st.gist} />
            <Txt x={mid} y={360} size={22} title muted>
              {i + 1}
            </Txt>
          </g>
        );
      })}
      <Marker x={(X(k) + X(k + 1)) / 2} y={Y(k) - 16} r={9} />
      {/* ce qui est dit */}
      <Card x={480} y={40} w={199} variant="contour" title={SAID} opacity={said} />
      <Card x={480} y={126} w={199} h={48} tone="fig3" variant="plein" title={["« À quoi bon ? »"]} opacity={give} />
      {/* les leviers */}
      <Wire pts={[[456, Y(4) - 3], [456, 206], [474, 206]]} tone="fig1" width={3} progress={prog(t, s[5].at + 0.4, 1.2)} />
      <Txt x={480} y={212} bold anchor="start" tone="fig1" opacity={up}>
        Pour remonter :
      </Txt>
      {LEVERS.map((l, i) => (
        <Card key={l[0]} x={480} y={224 + i * 52} w={199} h={46} tone="fig1" titleSize={17} title={l} opacity={lever(i)} />
      ))}
    </>
  );
}

/* Téléphone : l'escalier descend de ligne en ligne ; les paroles et les leviers en dessous. */
function Narrow({ t }: { t: number }) {
  const { s, k, active, said, give, up, lever } = descent(t);
  const rowY = (i: number) => 58 + i * 46;
  return (
    <>
      <Txt x={0} y={18} bold anchor="start" muted lines={["L’autostigmatisation,", "marche après marche"]} />
      {STEPS.map((st, i) => {
        const x = 30 + i * 6;
        return (
          <g key={st.name[0]} opacity={0.45 + 0.55 * fade(t, s[i].at, 0.6)}>
            <Stair i={i} active={active} x={x} y={rowY(i)} w={295 - x} h={40} />
            <text x={x + 6} y={rowY(i) + 26} fontSize={17} className="f-txt">
              <tspan fontWeight={700}>{`${i + 1}. ${st.name.join(" ")}`}</tspan>
              <tspan className="f-2">{st.gist.length ? ` ${st.gist.join(" ")}` : ""}</tspan>
            </text>
          </g>
        );
      })}
      <Marker x={14 + k * 6} y={rowY(k) + 20} r={7} />
      <Card x={1} y={298} w={294} variant="contour" title={SAID} opacity={said} />
      <Card x={40} y={382} w={216} h={44} tone="fig3" variant="plein" title={["« À quoi bon ? »"]} opacity={give} />
      <Txt x={0} y={460} bold anchor="start" tone="fig1" opacity={up}>
        Pour remonter :
      </Txt>
      {LEVERS_N.map((l, i) => (
        <Card key={l} x={1} y={472 + i * 44} w={270} h={38} tone="fig1" titleSize={17} title={[l]} opacity={lever(i)} />
      ))}
    </>
  );
}

export const aQuoiBon: Scene = {
  id: "a-quoi-bon",
  title: "De l’autostigmatisation à l’effet « à quoi bon »",
  desc: "Un escalier qui descend en cinq marches : connaître les stéréotypes, y adhérer, se les appliquer, perdre confiance, renoncer. Puis trois leviers pour remonter : rencontrer des pairs, travailler ses croyances, préparer le dévoilement.",
  w: 680,
  h: 384,
  duration: 33,
  steps: [
    { at: 0, title: "Connaître", caption: "La personne connaît les stéréotypes associés à son trouble." },
    { at: 5, title: "Adhérer", caption: "Elle pense qu’ils sont vrais." },
    { at: 10, title: "Se les appliquer", caption: "« Je suis comme ça, moi aussi. »" },
    { at: 15, title: "Perdre confiance", caption: "L’estime de soi et le sentiment d’efficacité diminuent." },
    { at: 20, title: "Renoncer", caption: "« À quoi bon chercher un travail, un logement, des amis ? » Cet effet peut ressembler à des symptômes négatifs : le repérer change la réponse." },
    { at: 26, title: "Les leviers", caption: "Rencontrer des pairs, travailler ses croyances, préparer le dévoilement : à qui, quoi, comment dire." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 600, Frame: Narrow }
};
