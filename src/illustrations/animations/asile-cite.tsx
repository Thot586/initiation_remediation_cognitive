import { Card, cardH, ease, fade, lerp, prog, Txt, Wire } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 1 : où et pour quoi soigne-t-on ? De l'asile au secteur, puis au parcours orienté rétablissement. */
type P = [number, number];
const PEOPLE: P[] = [
  [72, 182], [96, 182], [120, 182], [144, 182],
  [72, 204], [96, 204], [120, 204], [144, 204]
];
/* destinations dans les secteurs, près des CMP */
const SECTOR: P[] = [
  [262, 84], [264, 106], [416, 84], [414, 106],
  [306, 184], [306, 206], [374, 184], [374, 206]
];
const LIFE = [
  { label: "logement", x: 466, y: 150, w: 104 },
  { label: "travail", x: 576, y: 150, w: 104 },
  { label: "soins", x: 466, y: 186, w: 104 },
  { label: "loisirs", x: 576, y: 186, w: 104 },
  { label: "proches, pairs", x: 498, y: 222, w: 150 }
];

/** Ce qui est net à l'instant t : l'époque expliquée ; les autres passent au second plan, tout revient à la fin. */
function moments(t: number) {
  const s = asileCite.steps;
  const DIM = 0.35;
  const back = fade(t, s[3].at, 0.6);
  return {
    s,
    cur: stepIndex(asileCite, t),
    a2: fade(t, s[1].at, 0.8),
    a3: fade(t, s[2].at, 0.8),
    move: ease(prog(t, s[1].at + 1, 2.4)),
    w1: lerp(lerp(1, DIM, fade(t, s[1].at, 0.6)), 1, back),
    w2: lerp(lerp(1, DIM, fade(t, s[2].at, 0.6)), 1, back)
  };
}

function People({ from, to, r, move, opacity }: { from: P[]; to: P[]; r: number; move: number; opacity: number }) {
  return (
    <g className="ton-neutre" opacity={opacity}>
      {from.map((p, i) => (
        <circle key={i} cx={lerp(p[0], to[i][0], move)} cy={lerp(p[1], to[i][1], move)} r={r} className="f-point" />
      ))}
    </g>
  );
}

const house = (x: number, y: number, a: number, h: number) => `M${x - a} ${y} l${a} ${-h} l${a} ${h} v${a} h${-2 * a}z`;

function Wide({ t }: { t: number }) {
  const { s, cur, a2, a3, move, w1, w2 } = moments(t);
  return (
    <>
      {[["1838", 108, w1], ["1960", 340, a2 * w2], ["Aujourd’hui", 572, a3]].map(([year, x, a]) => (
        <Txt key={year} x={x as number} y={32} size={28} title tone="fig2" opacity={0.3 + 0.7 * (a as number)}>
          {year}
        </Txt>
      ))}
      {/* époque 1 : l'asile */}
      <g opacity={w1}>
        <rect x={18} y={46} width={180} height={180} rx={12} className="f-mur" />
        <path d="M46 112 L108 68 L170 112 Z M58 112 H158 V162 H58 Z" className="f-bati" />
        {[70, 92, 114, 136].map((x) => (
          <rect key={x} x={x} y={124} width={10} height={16} className="f-jour" />
        ))}
        <Txt x={108} y={278} size={19} title>
          L’asile
        </Txt>
        <Txt x={108} y={302} muted lines={["on soigne à l’écart", "de la cité"]} />
      </g>
      {/* époque 2 : le secteur */}
      <g opacity={a2 * w2}>
        <rect x={242} y={46} width={196} height={180} rx={12} className="f-card f-card--pale ton-fig4" />
        <path d="M340 46 V136 M242 172 L340 136 L438 172" className="f-repere" />
        {[[296, 88], [384, 88], [340, 188]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <path d={house(x, y, 14, 12)} className="f-card f-card--contour ton-fig4" />
            <Txt x={x} y={y + 32} bold tone="fig4">
              CMP
            </Txt>
          </g>
        ))}
        <Txt x={340} y={278} size={19} title>
          Le secteur
        </Txt>
        <Txt x={340} y={302} muted lines={["une équipe par", "territoire, des centres", "de proximité", "(futurs CMP)"]} />
      </g>
      <People from={PEOPLE} to={SECTOR} r={6} move={move} opacity={cur <= 1 ? 1 : w2} />
      {/* époque 3 : le parcours */}
      <g opacity={a3}>
        <circle cx={572} cy={94} r={46} className="f-card f-card--contour ton-fig1" />
        <Txt x={572} y={90} bold lines={["la", "personne"]} />
        {LIFE.map((l, i) => (
          <Card key={l.label} x={l.x} y={l.y} w={l.w} h={30} tone="fig1" variant="contour" titleSize={17} title={[l.label]} opacity={fade(t, s[2].at + 0.8 + i * 0.35, 0.5)} />
        ))}
        <Txt x={572} y={278} size={19} title>
          Le parcours
        </Txt>
        <Txt x={572} y={302} muted lines={["les soins au service", "de la vie choisie"]} />
      </g>
      {/* la question */}
      <Card x={40} y={386} w={260} h={44} variant="contour" title={["« Où soigner ? »"]} opacity={fade(t, s[3].at, 0.7)} />
      <Wire pts={[[304, 408], [376, 408]]} progress={prog(t, s[3].at + 1, 0.6)} />
      <Card x={380} y={386} w={260} h={44} tone="fig1" variant="plein" title={["« Pour quelle vie ? »"]} opacity={fade(t, s[3].at + 1.4, 0.7)} />
    </>
  );
}

/* Téléphone : les trois époques l'une sous l'autre, le dessin à gauche et le texte à droite. */
const PEOPLE_N: P[] = [
  [30, 92], [42, 92], [54, 92], [66, 92],
  [30, 103], [42, 103], [54, 103], [66, 103]
];
const SECTOR_N: P[] = [
  [14, 186], [32, 190], [64, 190], [82, 186],
  [20, 228], [20, 242], [76, 228], [76, 242]
];
const LIFE_N = [
  { label: "logement", x: 0, y: 378, w: 104 },
  { label: "travail", x: 112, y: 378, w: 88 },
  { label: "soins", x: 208, y: 378, w: 88 },
  { label: "proches, pairs", x: 0, y: 416, w: 160 },
  { label: "loisirs", x: 168, y: 416, w: 96 }
];

function Narrow({ t }: { t: number }) {
  const { s, cur, a2, a3, move, w1, w2 } = moments(t);
  const q = cardH({ title: ["x"] }) - 8;
  return (
    <>
      <g opacity={w1}>
        <rect x={2} y={8} width={92} height={104} rx={10} className="f-mur" />
        <path d="M18 54 L48 30 L78 54 Z M24 54 H72 V80 H24 Z" className="f-bati" />
        {[31, 44, 57].map((x) => (
          <rect key={x} x={x} y={60} width={7} height={10} className="f-jour" />
        ))}
        <Txt x={108} y={28} size={19} title anchor="start">
          1838 : l’asile
        </Txt>
        <Txt x={108} y={54} muted anchor="start" lines={["on soigne à l’écart", "de la cité"]} />
      </g>
      <g opacity={a2 * w2}>
        <rect x={2} y={140} width={92} height={112} rx={10} className="f-card f-card--pale ton-fig4" />
        <path d="M48 140 V196 M2 218 L48 196 L94 218" className="f-repere" />
        {[[24, 168], [72, 168], [48, 232]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={house(x, y, 9, 8)} className="f-card f-card--contour ton-fig4" />
        ))}
        <Txt x={108} y={156} size={19} title anchor="start">
          1960 : le secteur
        </Txt>
        <Txt x={108} y={182} muted anchor="start" lines={["une équipe par", "territoire, des", "centres de proximité", "(futurs CMP)"]} />
      </g>
      <People from={PEOPLE_N} to={SECTOR_N} r={4.5} move={move} opacity={cur <= 1 ? 1 : w2} />
      <g opacity={a3}>
        <circle cx={48} cy={318} r={44} className="f-card f-card--contour ton-fig1" />
        <Txt x={48} y={314} bold lines={["la", "personne"]} />
        <Txt x={108} y={286} size={19} title anchor="start" lines={["Aujourd’hui :", "le parcours"]} />
        <Txt x={108} y={338} muted anchor="start" lines={["les soins au service", "de la vie choisie"]} />
        {LIFE_N.map((l, i) => (
          <Card key={l.label} x={l.x} y={l.y} w={l.w} h={30} tone="fig1" variant="contour" titleSize={17} title={[l.label]} opacity={fade(t, s[2].at + 0.8 + i * 0.35, 0.5)} />
        ))}
      </g>
      <Card x={0} y={462} w={296} h={q} variant="contour" title={["« Où soigner ? »"]} opacity={fade(t, s[3].at, 0.7)} />
      <Wire pts={[[148, 462 + q + 2], [148, 462 + q + 20]]} progress={prog(t, s[3].at + 1, 0.6)} />
      <Card x={0} y={462 + q + 22} w={296} h={q} tone="fig1" variant="plein" title={["« Pour quelle vie ? »"]} opacity={fade(t, s[3].at + 1.4, 0.7)} />
    </>
  );
}

export const asileCite: Scene = {
  id: "asile-cite",
  title: "De l’asile à la cité",
  desc: "Trois époques côte à côte : l’asile de 1838, à l’écart de la cité ; le secteur de 1960, où une équipe suit la population d’un territoire, à l’hôpital et dans la cité ; le parcours orienté rétablissement, où la personne est au centre de sa vie, logement, travail, proches, soins, loisirs. La question est passée de « où soigner ? » à « pour quelle vie ? ».",
  w: 680,
  h: 436,
  duration: 30,
  steps: [
    { at: 0, title: "1838, l’asile", caption: "La loi du 30 juin 1838 prévoit un asile par département : on soigne à l’écart de la cité, souvent pour très longtemps." },
    { at: 7, title: "1960, le secteur", caption: "La circulaire du 15 mars 1960 découpe le territoire en secteurs : une même équipe suit la population d’une zone, à l’hôpital et dans la cité. Le dispensaire d’hygiène mentale deviendra le CMP." },
    { at: 15, title: "Aujourd’hui, le parcours", caption: "Avec le rétablissement, puis l’instruction de 2019 sur la réhabilitation psychosociale, on soutient la vie que la personne choisit, les soins servant d’appui." },
    { at: 23, title: "La question a changé", caption: "De « où soigner ? » à « pour quelle vie ? » : les objectifs se sont ajoutés les uns aux autres, sans que les précédents disparaissent." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 564, Frame: Narrow }
};
