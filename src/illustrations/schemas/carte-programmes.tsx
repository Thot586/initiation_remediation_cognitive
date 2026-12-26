import { Card, Svg, Txt, W, WN, type Tone } from "../kit";

/** Chapitre 9 : les programmes rangés selon leur cible principale et leur format. */
const ROWS: { name: string[]; y: number; h: number }[] = [
  { name: ["Neurocognition"], y: 40, h: 112 },
  { name: ["Cognition", "sociale"], y: 152, h: 112 },
  { name: ["Biais de", "raisonnement"], y: 264, h: 66 }
];
const CHIPS: { name: string; x: number; y: number; w: number; tone: Tone }[] = [
  { name: "CRT", x: 160, y: 52, w: 62, tone: "fig4" },
  { name: "RECOS", x: 230, y: 52, w: 92, tone: "fig4" },
  { name: "CIRCuiTS", x: 330, y: 52, w: 112, tone: "fig4" },
  { name: "Cognitus & Moi", x: 160, y: 100, w: 162, tone: "fig4" },
  { name: "NEAR", x: 474, y: 52, w: 80, tone: "fig4" },
  { name: "Gaïa", x: 160, y: 164, w: 70, tone: "fig5" },
  { name: "RC2S", x: 238, y: 164, w: 84, tone: "fig5" },
  { name: "ToMRemed", x: 474, y: 164, w: 120, tone: "fig5" },
  { name: "SCIT", x: 474, y: 212, w: 80, tone: "fig5" },
  { name: "MCT", x: 474, y: 278, w: 80, tone: "fig2" }
];
const Chip = ({ name, x, y, w, tone }: (typeof CHIPS)[number]) => <Card x={x} y={y} w={w} h={38} tone={tone} title={[name]} titleSize={17} />;

export function CarteProgrammes() {
  return (
    <Svg id="carte-programmes" h={330} narrow={{ h: narrowH, children: <Narrow /> }} title="Carte des programmes de remédiation" desc="Neurocognition, en individuel : CRT, RECOS, CIRCuiTS, et Cognitus et Moi chez l’enfant ; en groupe : NEAR, et IPT qui couvre aussi la cognition sociale. Cognition sociale, en individuel : Gaïa, RC2S ; en groupe : ToMRemed, SCIT. Biais de raisonnement, en groupe : MCT.">
      <Txt x={160} y={20} bold anchor="start" muted>
        Individuel
      </Txt>
      <Txt x={474} y={20} bold anchor="start" muted>
        Groupe
      </Txt>
      <line x1={458} y1={8} x2={458} y2={330} className="f-filet" />
      {ROWS.map((r) => (
        <g key={r.name[0]}>
          <line x1={0} y1={r.y} x2={W} y2={r.y} className="f-filet" />
          <Txt x={0} y={r.y + r.h / 2 + 6 - (r.name.length - 1) * 12} size={19} title anchor="start" lines={r.name} />
        </g>
      ))}
      {CHIPS.map((c) => (
        <Chip key={c.name} {...c} />
      ))}
      {/* IPT couvre neurocognition et cognition sociale, en groupe */}
      <Card x={614} y={52} w={66} h={198} tone="fig1" variant="plein" title={["IPT"]} />
    </Svg>
  );
}

/** Téléphone : un bloc par cible, une ligne par format ; IPT apparaît dans les deux blocs. */
const BLOCKS: { name: string; rows: { label: string; chips: [string, number, Tone][] }[] }[] = [
  {
    name: "Neurocognition",
    rows: [
      { label: "individuel", chips: [["CRT", 62, "fig4"], ["RECOS", 92, "fig4"], ["CIRCuiTS", 112, "fig4"], ["Cognitus & Moi", 162, "fig4"]] },
      { label: "en groupe", chips: [["NEAR", 80, "fig4"], ["IPT", 62, "fig1"]] }
    ]
  },
  {
    name: "Cognition sociale",
    rows: [
      { label: "individuel", chips: [["Gaïa", 70, "fig5"], ["RC2S", 80, "fig5"]] },
      { label: "en groupe", chips: [["ToMRemed", 118, "fig5"], ["SCIT", 70, "fig5"], ["IPT", 62, "fig1"]] }
    ]
  },
  { name: "Biais de raisonnement", rows: [{ label: "en groupe", chips: [["MCT", 80, "fig2"]] }] }
];

const places = (() => {
  let y = 0;
  return BLOCKS.map((b) => {
    const top = y;
    let cur = top + 36;
    const rows = b.rows.map((r) => {
      const label = cur + 18;
      cur += 28;
      let x = 0;
      const chips = r.chips.map(([name, w, tone]) => {
        if (x + w > WN) {
          x = 0;
          cur += 44;
        }
        const chip = { name, w, tone, x, y: cur };
        x += w + 8;
        return chip;
      });
      cur += 48;
      return { label: r.label, y: label, chips };
    });
    y = cur + 12;
    return { name: b.name, top, rows };
  });
})();
const fin = places[2].rows[0].chips[0].y + 38;
const narrowH = fin + 76;

function Narrow() {
  return (
    <>
      {places.map((b, i) => (
        <g key={b.name}>
          {i > 0 && <line x1={0} y1={b.top - 6} x2={WN} y2={b.top - 6} className="f-filet" />}
          <Txt x={0} y={b.top + 24} size={19} title anchor="start">
            {b.name}
          </Txt>
          {b.rows.map((r) => (
            <g key={r.label}>
              <Txt x={0} y={r.y} anchor="start" muted>
                {r.label}
              </Txt>
              {r.chips.map((c) => (
                <Chip key={c.name} {...c} />
              ))}
            </g>
          ))}
        </g>
      ))}
      <Txt x={0} y={fin + 28} anchor="start" muted italic lines={["IPT, programme intégratif,", "travaille la neurocognition", "et la cognition sociale."]} />
    </>
  );
}
