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
const LIFE = [
  { label: "logement", x: 414, y: 144 },
  { label: "travail", x: 514, y: 144 },
  { label: "proches, pairs", x: 414, y: 180 },
  { label: "loisirs", x: 514, y: 180 },
  { label: "soins", x: 464, y: 216 }
];

export const asileCite: Scene = {
  id: "asile-cite",
  title: "De l’asile à la cité",
  desc: "Trois époques côte à côte : l’asile de 1838, à l’écart de la cité ; le secteur de 1960, où une équipe suit la population d’un territoire avec le CMP pour pivot ; le parcours orienté rétablissement, où la personne est au centre de sa vie, logement, travail, proches, soins, loisirs. La question est passée de « où soigner ? » à « pour quelle vie ? ».",
  w: 560,
  h: 372,
  duration: 30,
  steps: [
    { at: 0, title: "1838, l’asile", caption: "La loi du 30 juin 1838 prévoit un asile par département : on soigne à l’écart de la cité, souvent pour très longtemps." },
    { at: 7, title: "1960, le secteur", caption: "La circulaire du 15 mars 1960 découpe le territoire en secteurs : une même équipe suit la population d’une zone, à l’hôpital et dans la cité, avec le CMP pour pivot." },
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
              <Label x={x} y={y + 30} size={12} weight={700}>
                CMP
              </Label>
            </g>
          ))}
          <Label x={262} y={254} size={16} weight={700}>
            Le secteur
          </Label>
          <Label x={262} y={274} size={13.5} muted lines={["une équipe par territoire,", "des centres de proximité", "(CMP)"]} />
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
          <Label x={464} y={95} size={12} weight={700}>
            la personne
          </Label>
          {LIFE.map((l, i) => (
            <g key={l.label} opacity={fade(t, s[2].at + 0.8 + i * 0.35, 0.5)}>
              <rect x={l.x - 45} y={l.y - 13} width={90} height={26} rx={13} className="fig-box fig-plain" strokeWidth={1.5} />
              <Label x={l.x} y={l.y + 4.5} size={11.5} weight={700}>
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
