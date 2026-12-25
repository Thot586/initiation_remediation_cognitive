import { Label, Svg } from "../kit";

/** Chapitre 9 : les programmes rangés selon leur cible principale et leur format. */
const ROWS = [
  { name: ["Neurocognition"], y: 50, h: 96 },
  { name: ["Cognition", "sociale"], y: 156, h: 96 },
  { name: ["Biais de", "raisonnement"], y: 262, h: 54 }
];
type Chip = { name: string; x: number; y: number; w: number; tone: string };
const CHIPS: Chip[] = [
  { name: "CRT", x: 150, y: 60, w: 56, tone: "violet" },
  { name: "RECOS", x: 214, y: 60, w: 74, tone: "violet" },
  { name: "CIRCuiTS", x: 296, y: 60, w: 90, tone: "violet" },
  { name: "Cognitus & Moi", x: 150, y: 102, w: 136, tone: "violet" },
  { name: "NEAR", x: 400, y: 60, w: 70, tone: "violet" },
  { name: "Gaïa", x: 150, y: 166, w: 62, tone: "blue" },
  { name: "RC2S", x: 220, y: 166, w: 66, tone: "blue" },
  { name: "ToMRemed", x: 400, y: 166, w: 100, tone: "blue" },
  { name: "SCIT", x: 400, y: 208, w: 62, tone: "blue" },
  { name: "MCT", x: 400, y: 272, w: 62, tone: "red" }
];

export function CarteProgrammes() {
  return (
    <Svg id="carte-programmes" w={560} h={330} narrow={{ h: 612, children: <Narrow /> }} title="Carte des programmes de remédiation" desc="Neurocognition, en individuel : CRT, RECOS, CIRCuiTS, et Cognitus et Moi chez l’enfant ; en groupe : NEAR, et IPT qui couvre aussi la cognition sociale. Cognition sociale, en individuel : Gaïa, RC2S ; en groupe : ToMRemed, SCIT. Biais de raisonnement, en groupe : MCT.">
      <Label x={265} y={32} size={15} weight={700} muted>
        Individuel
      </Label>
      <Label x={470} y={32} size={15} weight={700} muted>
        Groupe
      </Label>
      <line x1={392} y1={44} x2={392} y2={322} className="fig-grid" strokeDasharray="4 4" />
      {ROWS.map((r) => (
        <g key={r.name.join(" ")}>
          <rect x={10} y={r.y} width={540} height={r.h} rx={10} className="fig-grid" />
          <Label x={22} y={r.y + r.h / 2 + 5 - (r.name.length - 1) * 9} size={15} weight={700} anchor="start" lines={r.name} />
        </g>
      ))}
      {CHIPS.map((c) => (
        <g key={c.name}>
          <rect x={c.x} y={c.y} width={c.w} height={34} rx={17} className={`fig-box fig-${c.tone}`} strokeWidth={1.6} />
          <Label x={c.x + c.w / 2} y={c.y + 23} size={14} weight={700}>
            {c.name}
          </Label>
        </g>
      ))}
      {/* IPT couvre neurocognition et cognition sociale, en groupe */}
      <rect x={508} y={60} width={34} height={182} rx={17} className="fig-box fig-green" strokeWidth={1.6} />
      <text x={0} y={0} transform="translate(531 151) rotate(-90)" textAnchor="middle" fontSize={14} fontWeight={700} className="fig-text">
        IPT
      </text>
    </Svg>
  );
}

/** Téléphone : un bloc par cible, une ligne par format ; IPT apparaît dans les deux blocs. */
function Narrow() {
  type R = { label: string; chips: { name: string; w: number; tone: string }[] };
  const blocks: { name: string; rows: R[] }[] = [
    {
      name: "Neurocognition",
      rows: [
        { label: "individuel", chips: [{ name: "CRT", w: 58, tone: "violet" }, { name: "RECOS", w: 86, tone: "violet" }, { name: "CIRCuiTS", w: 104, tone: "violet" }, { name: "Cognitus & Moi", w: 160, tone: "violet" }] },
        { label: "en groupe", chips: [{ name: "NEAR", w: 72, tone: "violet" }, { name: "IPT", w: 56, tone: "green" }] }
      ]
    },
    {
      name: "Cognition sociale",
      rows: [
        { label: "individuel", chips: [{ name: "Gaïa", w: 66, tone: "blue" }, { name: "RC2S", w: 74, tone: "blue" }] },
        { label: "en groupe", chips: [{ name: "ToMRemed", w: 122, tone: "blue" }, { name: "SCIT", w: 70, tone: "blue" }, { name: "IPT", w: 56, tone: "green" }] }
      ]
    },
    { name: "Biais de raisonnement", rows: [{ label: "en groupe", chips: [{ name: "MCT", w: 66, tone: "red" }] }] }
  ];
  let y = 0;
  const places = blocks.map((b) => {
    const top = y;
    let cur = top + 34;
    const rows = b.rows.map((r) => {
      const label = cur + 18;
      cur += 28;
      let x = 10;
      const chips = r.chips.map((c) => {
        if (x + c.w > 312) {
          x = 10;
          cur += 40;
        }
        const chip = { ...c, x, y: cur };
        x += c.w + 6;
        return chip;
      });
      cur += 44;
      return { label: r.label, y: label, chips };
    });
    y = cur + 14;
    return { name: b.name, top, h: cur + 4 - top, rows };
  });
  return (
    <>
      {places.map((b) => (
        <g key={b.name}>
          <rect x={0} y={b.top} width={320} height={b.h} rx={10} className="fig-grid" />
          <Label x={10} y={b.top + 25} size={18} weight={700} anchor="start">
            {b.name}
          </Label>
          {b.rows.map((r) => (
            <g key={r.label}>
              <Label x={10} y={r.y} anchor="start" muted>
                {r.label}
              </Label>
              {r.chips.map((c) => (
                <g key={c.name}>
                  <rect x={c.x} y={c.y} width={c.w} height={34} rx={17} className={`fig-box fig-${c.tone}`} strokeWidth={1.6} />
                  <Label x={c.x + c.w / 2} y={c.y + 23} weight={700}>
                    {c.name}
                  </Label>
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
      <Label x={0} y={y + 14} anchor="start" muted italic lines={["IPT, programme intégratif,", "travaille la neurocognition", "et la cognition sociale."]} />
    </>
  );
}
