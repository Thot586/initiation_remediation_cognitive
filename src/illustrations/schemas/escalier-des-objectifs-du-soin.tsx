import { Label, Svg, type Tone } from "../kit";

/** Chapitre 1 : l'escalier des objectifs du soin ; chaque marche s'ajoute aux précédentes. */
const STEPS: { title: string[]; one: string; eraOne: string; era: string[]; tone: Tone }[] = [
  { title: ["Réduire les", "symptômes"], one: "Réduire les symptômes", eraOne: "l’asile, les médicaments", era: ["l’asile,", "les médicaments"], tone: "blue" },
  { title: ["Prévenir les", "rechutes"], one: "Prévenir les rechutes", eraOne: "le secteur, le suivi", era: ["le secteur,", "le suivi"], tone: "yellow" },
  { title: ["Gagner en", "autonomie"], one: "Gagner en autonomie", eraOne: "la réadaptation", era: ["la", "réadaptation"], tone: "red" },
  { title: ["S’insérer", "socialement"], one: "S’insérer socialement", eraOne: "la réhabilitation", era: ["la", "réhabilitation"], tone: "green" },
  { title: ["Se rétablir :", "mener la vie", "choisie"], one: "Se rétablir : mener la vie choisie", eraOne: "le rétablissement", era: ["le", "rétablissement"], tone: "violet" }
];
const BASE = 256;
const W = 104;
const X = (i: number) => 8 + i * 110;
const TOP = (i: number) => BASE - 74 - i * 40;

export function EscalierDesObjectifsDuSoin() {
  return (
    <Svg
      id="escalier-des-objectifs-du-soin"
      w={560}
      h={334}
      title="L’escalier des objectifs du soin"
      narrow={{ h: 384, children: <Narrow /> }}
      desc="Cinq marches montantes, chacune associée à une approche : réduire les symptômes (l’asile, les médicaments), prévenir les rechutes (le secteur, le suivi), gagner en autonomie (la réadaptation), s’insérer socialement (la réhabilitation), se rétablir en menant la vie choisie (le rétablissement). Chaque marche s’ajoute aux précédentes sans les remplacer."
    >
      {STEPS.map((s, i) => (
        <g key={s.era.join("")}>
          <rect x={X(i)} y={TOP(i)} width={W} height={BASE - TOP(i)} rx={10} className={`fig-box fig-${s.tone}${i === 4 ? " is-strong" : ""}`} />
          <Label x={X(i) + W / 2} y={TOP(i) + 24} size={14.5} weight={700} lines={s.title} />
          <Label x={X(i) + W / 2} y={BASE + 20} size={12.5} muted lines={s.era} />
        </g>
      ))}
      <line x1={4} y1={BASE} x2={556} y2={BASE} className="fig-line" strokeWidth={2} />
      <Label x={280} y={BASE + 70} size={13} muted italic>
        Chaque marche s’ajoute aux précédentes, sans les remplacer.
      </Label>
    </Svg>
  );
}

/** Téléphone : les marches s'empilent, de la première (en bas) à la dernière (en haut). */
function Narrow() {
  return (
    <>
      {STEPS.map((s, i) => {
        const y = 6 + (4 - i) * 64;
        const w = 216 + i * 26;
        return (
          <g key={s.one}>
            <rect x={2} y={y} width={w} height={56} rx={10} className={`fig-box fig-${s.tone}${i === 4 ? " is-strong" : ""}`} />
            <Label x={14} y={y + 23} size={14} weight={700} anchor="start">
              {s.one}
            </Label>
            <Label x={14} y={y + 43} size={13} anchor="start" muted>
              {s.eraOne}
            </Label>
          </g>
        );
      })}
      <Label x={2} y={352} size={13} anchor="start" muted italic lines={["Chaque marche s’ajoute aux précédentes,", "sans les remplacer."]} />
    </>
  );
}
