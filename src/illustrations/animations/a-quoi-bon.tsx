import { Arrow, Box, ease, fade, Glyph, Label, lerp, prog } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 5 : la progression de l'autostigmatisation (Corrigan) jusqu'à l'effet « à quoi bon », puis les leviers. */
const STEPS = [
  { name: ["Connaître"], gist: ["les", "stéréotypes"] },
  { name: ["Y croire"], gist: ["« c’est", "vrai »"] },
  { name: ["Se les", "appliquer"], gist: ["à soi"] },
  { name: ["Perdre", "confiance"], gist: ["en soi"] },
  { name: ["Renoncer"], gist: [] as string[] }
];
// La première marche est plus large : le mot « stéréotypes » doit y tenir.
const X = (i: number) => (i < 1 ? i * 85 : 11 + i * 74);
const LARGEUR = (i: number) => X(i + 1) - X(i);
const Y = (i: number) => 52 + i * 46;

export const aQuoiBon: Scene = {
  id: "a-quoi-bon",
  title: "De l’autostigmatisation à l’effet « à quoi bon »",
  desc: "Un escalier qui descend en cinq marches : connaître les stéréotypes, y adhérer, se les appliquer, perdre confiance, renoncer. Puis trois leviers pour remonter : rencontrer des pairs, travailler ses croyances, préparer le dévoilement.",
  w: 560,
  h: 360,
  duration: 33,
  steps: [
    { at: 0, title: "Connaître", caption: "La personne connaît les stéréotypes associés à son trouble." },
    { at: 5, title: "Adhérer", caption: "Elle pense qu’ils sont vrais." },
    { at: 10, title: "Se les appliquer", caption: "« Je suis comme ça, moi aussi. »" },
    { at: 15, title: "Perdre confiance", caption: "L’estime de soi et le sentiment d’efficacité diminuent." },
    { at: 20, title: "Renoncer", caption: "« À quoi bon chercher un travail, un logement, des amis ? » Cet effet peut ressembler à des symptômes négatifs : le repérer change la réponse." },
    { at: 26, title: "Les leviers", caption: "Rencontrer des pairs, travailler ses croyances, préparer le dévoilement : à qui, quoi, comment dire." }
  ],
  Frame({ t }) {
    const s = aQuoiBon.steps;
    const cur = stepIndex(aQuoiBon, t);
    let k = 0;
    for (let i = 1; i < 5; i++) k = lerp(k, i, ease(prog(t, s[i].at, 1.2)));
    const fx = X(k) + 38;
    const fy = Y(k) - 16;
    return (
      <>
        <Label x={10} y={22} size={14} weight={700} anchor="start" muted>
          L’autostigmatisation, marche après marche
        </Label>
        {STEPS.map((st, i) => {
          const active = i === Math.min(cur, 4);
          return (
            <g key={st.name.join(" ")} opacity={0.3 + 0.7 * fade(t, s[i].at, 0.6)}>
              <rect x={X(i)} y={Y(i)} width={LARGEUR(i)} height={330 - Y(i) - 10} rx={6} className={`fig-box fig-${active ? "yellow" : i < cur ? "red" : "plain"}${active ? " is-strong" : ""}`} />
              <Label x={X(i) + LARGEUR(i) / 2} y={Y(i) + 22} size={13} weight={700} lines={st.name} />
              <Label x={X(i) + LARGEUR(i) / 2} y={Y(i) + 26 + st.name.length * 17} size={12.5} muted lines={st.gist} />
              <Label x={X(i) + LARGEUR(i) / 2} y={330 - 18} size={20} weight={700} muted>
                {i + 1}
              </Label>
            </g>
          );
        })}
        <Glyph shape="circle" x={fx} y={fy} size={22} tone="yellow" />
        {/* paroles */}
        <g opacity={fade(t, s[2].at + 0.6, 0.5) * (1 - 0.7 * fade(t, s[4].at, 0.5))}>
          <Box x={388} y={40} w={170} h={58} tone="plain" title={["« Je suis comme ça,", "moi aussi. »"]} size={14} r={22} />
        </g>
        <g opacity={fade(t, s[4].at + 0.6, 0.5)}>
          <Box x={388} y={112} w={170} h={42} tone="red" strong title={["« À quoi bon ? »"]} size={15} r={21} />
        </g>
        {/* les leviers */}
        <Arrow from={[X(4) + 52, Y(4) - 30]} to={[384, 226]} bend={-30} tone="green" width={3} progress={prog(t, s[5].at + 0.4, 1.2)} />
        <g opacity={fade(t, s[5].at + 1, 0.5)}>
          <Label x={388} y={186} size={14} weight={700} anchor="start">
            Pour remonter :
          </Label>
        </g>
        {["rencontrer des pairs", "travailler ses croyances", "préparer le dévoilement"].map((l, i) => (
          <g key={l} opacity={fade(t, s[5].at + 1.4 + i * 0.6, 0.5)}>
            <rect x={386} y={198 + i * 38} width={173} height={30} rx={15} className="fig-box fig-green" strokeWidth={1.6} />
            <Label x={472.5} y={218 + i * 38} size={13.5} weight={700}>
              {l}
            </Label>
          </g>
        ))}
      </>
    );
  }
};

/* Téléphone : l'escalier descend de ligne en ligne ; les paroles et les leviers en dessous. */
function NarrowFrame({ t }: { t: number }) {
  const s = aQuoiBon.steps;
  const cur = stepIndex(aQuoiBon, t);
  let k = 0;
  for (let i = 1; i < 5; i++) k = lerp(k, i, ease(prog(t, s[i].at, 1.2)));
  const rowY = (i: number) => 52 + i * 46;
  const rowX = (i: number) => i * 6;
  return (
    <>
      <Label x={0} y={18} weight={700} anchor="start" muted lines={["L’autostigmatisation,", "marche après marche"]} />
      {STEPS.map((st, i) => {
        const active = i === Math.min(cur, 4);
        return (
          <g key={st.name.join(" ")} opacity={0.3 + 0.7 * fade(t, s[i].at, 0.6)}>
            <rect x={rowX(i) + 24} y={rowY(i)} width={296 - rowX(i)} height={40} rx={8} className={`fig-box fig-${active ? "yellow" : i < cur ? "red" : "plain"}${active ? " is-strong" : ""}`} />
            <text x={rowX(i) + 31} y={rowY(i) + 26} fontSize={17} className="fig-text">
              <tspan fontWeight={700}>{`${i + 1}. ${st.name.join(" ")}`}</tspan>
              <tspan className="fig-sub">{st.gist.length ? ` ${st.gist.join(" ")}` : ""}</tspan>
            </text>
          </g>
        );
      })}
      <Glyph shape="circle" x={rowX(k) + 11} y={rowY(k) + 20} size={18} tone="yellow" />
      <g opacity={fade(t, s[2].at + 0.6, 0.5) * (1 - 0.7 * fade(t, s[4].at, 0.5))}>
        <Box x={0} y={292} w={320} h={62} tone="plain" title={["« Je suis comme ça,", "moi aussi. »"]} r={22} />
      </g>
      <g opacity={fade(t, s[4].at + 0.6, 0.5)}>
        <Box x={40} y={362} w={240} h={40} tone="red" strong title={["« À quoi bon ? »"]} r={20} />
      </g>
      <g opacity={fade(t, s[5].at + 1, 0.5)}>
        <Label x={0} y={434} weight={700} anchor="start">
          Pour remonter :
        </Label>
      </g>
      {["rencontrer des pairs", "travailler ses croyances", "préparer le dévoilement"].map((l, i) => (
        <g key={l} opacity={fade(t, s[5].at + 1.4 + i * 0.6, 0.5)}>
          <rect x={0} y={446 + i * 44} width={270} height={38} rx={19} className="fig-box fig-green" strokeWidth={1.6} />
          <Label x={135} y={471 + i * 44} weight={700}>
            {l}
          </Label>
        </g>
      ))}
    </>
  );
}
aQuoiBon.narrow = { w: 320, h: 576, Frame: NarrowFrame };
