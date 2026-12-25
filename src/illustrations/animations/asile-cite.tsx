import { Arrow, Box, fade, Glyph, Label, lerp, prog, ease } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 1 : où et pour quoi soigne-t-on ? De l'asile au secteur, puis au parcours orienté rétablissement. */
const PEOPLE: [number, number][] = [
  [60, 132], [84, 132], [108, 132], [132, 132],
  [60, 156], [84, 156], [108, 156], [132, 156]
];
// destinations dans les secteurs (3 secteurs, près des CMP)
const SECTOR: [number, number][] = [
  [210, 136], [232, 128], [246, 148],
  [280, 136], [302, 128], [318, 148],
  [228, 208], [298, 208]
];
const LIFE: { label: string; x: number; y: number; w?: number }[] = [
  { label: "logement", x: 414, y: 144 },
  { label: "travail", x: 514, y: 144 },
  { label: "soins", x: 414, y: 180 },
  { label: "loisirs", x: 514, y: 180 },
  { label: "proches, pairs", x: 464, y: 216, w: 124 }
];

export const asileCite: Scene = {
  id: "asile-cite",
  title: "De l’asile à la cité",
  desc: "Trois époques côte à côte : l’asile de 1838, à l’écart de la cité ; le secteur de 1960, où une équipe suit la population d’un territoire, à l’hôpital et dans la cité ; le parcours orienté rétablissement, où la personne est au centre de sa vie, logement, travail, proches, soins, loisirs. La question est passée de « où soigner ? » à « pour quelle vie ? ».",
  w: 560,
  h: 372,
  duration: 30,
  steps: [
    { at: 0, title: "1838, l’asile", caption: "La loi du 30 juin 1838 prévoit un asile par département : on soigne à l’écart de la cité, souvent pour très longtemps." },
    { at: 7, title: "1960, le secteur", caption: "La circulaire du 15 mars 1960 découpe le territoire en secteurs : une même équipe suit la population d’une zone, à l’hôpital et dans la cité. Le dispensaire d’hygiène mentale deviendra le CMP." },
    { at: 15, title: "Aujourd’hui, le parcours", caption: "Avec le rétablissement, puis l’instruction de 2019 sur la réhabilitation psychosociale, on soutient la vie que la personne choisit, les soins servant d’appui." },
    { at: 23, title: "La question a changé", caption: "De « où soigner ? » à « pour quelle vie ? » : les objectifs se sont ajoutés les uns aux autres, sans que les précédents disparaissent." }
  ],
  Frame({ t }) {
    const s = asileCite.steps;
    const cur = stepIndex(asileCite, t);
    const a1 = fade(t, 0, 0.8);
    const a2 = fade(t, s[1].at, 0.8);
    const a3 = fade(t, s[2].at, 0.8);
    const move = ease(prog(t, s[1].at + 1, 2.4));
    /* L'époque expliquée reste nette, les autres passent au second plan ; tout revient à la dernière étape. */
    const DIM = 0.3;
    const back = fade(t, s[3].at, 0.6);
    const w1 = lerp(lerp(1, DIM, fade(t, s[1].at, 0.6)), 1, back);
    const w2 = lerp(lerp(1, DIM, fade(t, s[2].at, 0.6)), 1, back);
    return (
      <>
        {/* époque 1 : l'asile */}
        <g opacity={a1 * w1}>
          <Label x={96} y={24} size={17} weight={700}>
            1838
          </Label>
          <rect x={20} y={40} width={152} height={150} rx={12} className="fig-box fig-plain" strokeDasharray="2 0" strokeWidth={4} />
          <path d="M44 120 L96 74 L148 120 Z" className="fig-box fig-ink" />
          <rect x={44} y={120} width={104} height={56} className="fig-box fig-ink" />
          <Label x={96} y={214} size={16} weight={700}>
            L’asile
          </Label>
          <Label x={96} y={234} size={13.5} muted lines={["on soigne à l’écart", "de la cité"]} />
        </g>
        {/* époque 2 : le secteur */}
        <g opacity={a2 * w2}>
          <Label x={262} y={24} size={17} weight={700}>
            1960
          </Label>
          <rect x={192} y={40} width={140} height={190} rx={12} className="fig-box fig-blue" />
          <path d="M262 40 V136 M192 172 L262 136 L332 172" className="fig-line" strokeWidth={2} strokeDasharray="5 4" />
          {[[226, 82], [298, 82], [262, 186]].map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x - 14} ${y} l14 -12 l14 12 v14 h-28z`} className="fig-box fig-plain" strokeWidth={1.6} />
              <Label x={x} y={y + 30} size={12.5} weight={700}>
                CMP
              </Label>
            </g>
          ))}
          <Label x={262} y={254} size={16} weight={700}>
            Le secteur
          </Label>
          <Label x={262} y={274} size={13.5} muted lines={["une équipe par territoire,", "des centres de proximité", "(futurs CMP)"]} />
        </g>
        {/* personnes : de l'asile vers les secteurs */}
        {PEOPLE.map((p, i) => {
          const q = SECTOR[i];
          const x = lerp(p[0], q[0], move);
          const y = lerp(p[1], q[1], move);
          return <circle key={i} cx={x} cy={y} r={6} className="fig-dot fig-ink" opacity={a1 * (cur <= 1 ? 1 : w2)} />;
        })}
        {/* époque 3 : le parcours */}
        <g opacity={a3}>
          <Label x={464} y={24} size={17} weight={700}>
            Aujourd’hui
          </Label>
          <circle cx={464} cy={76} r={42} className="fig-box fig-green" strokeWidth={2.4} />
          <Glyph shape="circle" x={464} y={62} size={18} tone="green" />
          <Label x={464} y={95} size={12.5} weight={700}>
            la personne
          </Label>
          {LIFE.map((l, i) => (
            <g key={l.label} opacity={fade(t, s[2].at + 0.8 + i * 0.35, 0.5)}>
              <rect x={l.x - (l.w ?? 90) / 2} y={l.y - 13} width={l.w ?? 90} height={26} rx={13} className="fig-box fig-plain" strokeWidth={1.5} />
              <Label x={l.x} y={l.y + 4.5} size={12.5} weight={700}>
                {l.label}
              </Label>
            </g>
          ))}
          <Label x={464} y={254} size={16} weight={700}>
            Le parcours
          </Label>
          <Label x={464} y={274} size={13.5} muted lines={["les soins au service", "de la vie choisie"]} />
        </g>
        {/* la question */}
        <g opacity={fade(t, s[3].at, 0.7)}>
          <Box x={20} y={330} w={300} h={34} tone="plain" title={["« Où soigner ? »"]} size={16} r={17} />
        </g>
        <Arrow from={[324, 347]} to={[352, 347]} progress={prog(t, s[3].at + 1, 0.6)} />
        <g opacity={fade(t, s[3].at + 1.4, 0.7)}>
          <Box x={356} y={330} w={196} h={34} tone="green" strong title={["« Pour quelle vie ? »"]} size={16} r={17} />
        </g>
      </>
    );
  }
};

/* Téléphone : les trois époques l'une sous l'autre, le dessin à gauche et le texte à droite. */
const PEOPLE_N: [number, number][] = [
  [26, 74], [40, 74], [56, 74], [70, 74],
  [26, 88], [40, 88], [56, 88], [70, 88]
];
const SECTOR_N: [number, number][] = [
  [16, 172], [30, 160], [36, 182],
  [62, 172], [76, 160], [82, 182],
  [36, 214], [62, 214]
];
const LIFE_N = [
  { label: "logement", x: 108, y: 322, w: 74 },
  { label: "travail", x: 186, y: 322, w: 64 },
  { label: "soins", x: 254, y: 322, w: 52 },
  { label: "proches, pairs", x: 108, y: 350, w: 116 },
  { label: "loisirs", x: 228, y: 350, w: 62 }
];
function NarrowFrame({ t }: { t: number }) {
  const s = asileCite.steps;
  const cur = stepIndex(asileCite, t);
  const a1 = fade(t, 0, 0.8);
  const a2 = fade(t, s[1].at, 0.8);
  const a3 = fade(t, s[2].at, 0.8);
  const move = ease(prog(t, s[1].at + 1, 2.4));
  const DIM = 0.3;
  const back = fade(t, s[3].at, 0.6);
  const w1 = lerp(lerp(1, DIM, fade(t, s[1].at, 0.6)), 1, back);
  const w2 = lerp(lerp(1, DIM, fade(t, s[2].at, 0.6)), 1, back);
  return (
    <>
      {/* 1838 */}
      <g opacity={a1 * w1}>
        <rect x={2} y={8} width={94} height={96} rx={10} className="fig-box fig-plain" strokeWidth={3.4} />
        <path d="M18 60 L49 32 L80 60 Z" className="fig-box fig-ink" />
        <rect x={18} y={60} width={62} height={36} className="fig-box fig-ink" />
        <Label x={110} y={26} size={15} weight={700} anchor="start">
          1838 : l’asile
        </Label>
        <Label x={110} y={46} size={13} muted anchor="start" lines={["on soigne à l’écart", "de la cité"]} />
      </g>
      {/* 1960 */}
      <g opacity={a2 * w2}>
        <rect x={2} y={124} width={94} height={104} rx={10} className="fig-box fig-blue" />
        <path d="M49 124 V176 M2 200 L49 176 L96 200" className="fig-line" strokeWidth={2} strokeDasharray="5 4" />
        {[[26, 146], [72, 146], [49, 206]].map(([x, y], i) => (
          <path key={i} d={`M${x - 9} ${y} l9 -8 l9 8 v9 h-18z`} className="fig-box fig-plain" strokeWidth={1.4} />
        ))}
        <Label x={110} y={142} size={15} weight={700} anchor="start">
          1960 : le secteur
        </Label>
        <Label x={110} y={162} size={13} muted anchor="start" lines={["une équipe par territoire,", "des centres de proximité", "(futurs CMP)"]} />
      </g>
      {PEOPLE_N.map((p, i) => {
        const q = SECTOR_N[i];
        return <circle key={i} cx={lerp(p[0], q[0], move)} cy={lerp(p[1], q[1], move)} r={4.5} className="fig-dot fig-ink" opacity={a1 * (cur <= 1 ? 1 : w2)} />;
      })}
      {/* aujourd'hui */}
      <g opacity={a3}>
        <circle cx={49} cy={290} r={38} className="fig-box fig-green" strokeWidth={2.4} />
        <Glyph shape="circle" x={49} y={290} size={18} tone="green" />
        <Label x={49} y={346} size={13} weight={700}>
          la personne
        </Label>
        <Label x={110} y={266} size={15} weight={700} anchor="start">
          Aujourd’hui : le parcours
        </Label>
        <Label x={110} y={286} size={13} muted anchor="start" lines={["les soins au service", "de la vie choisie"]} />
        {LIFE_N.map((l, i) => (
          <g key={l.label} opacity={fade(t, s[2].at + 0.8 + i * 0.35, 0.5)}>
            <rect x={l.x} y={l.y - 12} width={l.w} height={24} rx={12} className="fig-box fig-plain" strokeWidth={1.4} />
            <Label x={l.x + l.w / 2} y={l.y + 5} size={13} weight={700}>
              {l.label}
            </Label>
          </g>
        ))}
      </g>
      {/* la question */}
      <g opacity={fade(t, s[3].at, 0.7)}>
        <Box x={0} y={384} w={320} h={32} tone="plain" title={["« Où soigner ? »"]} size={15} r={16} />
      </g>
      <Arrow from={[160, 418]} to={[160, 432]} size={7} progress={prog(t, s[3].at + 1, 0.6)} />
      <g opacity={fade(t, s[3].at + 1.4, 0.7)}>
        <Box x={0} y={436} w={320} h={32} tone="green" strong title={["« Pour quelle vie ? »"]} size={15} r={16} />
      </g>
    </>
  );
}
asileCite.narrow = { w: 320, h: 472, Frame: NarrowFrame };
