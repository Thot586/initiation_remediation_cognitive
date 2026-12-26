import { Card, cardH, Svg, Txt, W } from "../kit";

/** Chapitre 1 : l'escalier des objectifs du soin ; chaque marche s'ajoute aux précédentes. */
const STEPS = [
  { title: ["Réduire les", "symptômes"], one: ["Réduire les symptômes"], era: ["l’asile, les", "médicaments"], eraOne: "l’asile, les médicaments" },
  { title: ["Prévenir les", "rechutes"], one: ["Prévenir les rechutes"], era: ["le secteur,", "le suivi"], eraOne: "le secteur, le suivi" },
  { title: ["Gagner en", "autonomie"], one: ["Gagner en autonomie"], era: ["la", "réadaptation"], eraOne: "la réadaptation" },
  { title: ["S’insérer", "socialement"], one: ["S’insérer socialement"], era: ["la", "réhabilitation"], eraOne: "la réhabilitation" },
  { title: ["Se rétablir :", "mener la vie", "choisie"], one: ["Se rétablir :", "mener la vie choisie"], era: ["le", "rétablissement"], eraOne: "le rétablissement" }
];
const BASE = 262;

export function EscalierDesObjectifsDuSoin() {
  return (
    <Svg
      id="escalier-des-objectifs-du-soin"
      h={344}
      title="L’escalier des objectifs du soin"
      narrow={{ h: narrowH, children: <Narrow /> }}
      desc="Cinq marches montantes, chacune associée à une approche : réduire les symptômes (l’asile, les médicaments), prévenir les rechutes (le secteur, le suivi), gagner en autonomie (la réadaptation), s’insérer socialement (la réhabilitation), se rétablir en menant la vie choisie (le rétablissement). Chaque marche s’ajoute aux précédentes sans les remplacer."
    >
      {STEPS.map((s, i) => {
        const x = i * 137;
        const y = 144 - i * 36;
        return (
          <g key={s.eraOne}>
            <Card x={x} y={y} w={132} h={BASE - y} tone="fig1" variant={i === 4 ? "plein" : "pale"} title={s.title} top />
            <Txt x={x + 66} y={BASE + 24} muted lines={s.era} />
          </g>
        );
      })}
      <line x1={0} y1={BASE + 1} x2={W} y2={BASE + 1} className="f-axe" />
      <Txt x={W / 2} y={338} muted italic>
        Chaque marche s’ajoute aux précédentes, sans les remplacer.
      </Txt>
    </Svg>
  );
}

/** Téléphone : les marches s'empilent, de la première (en bas) à la dernière (en haut). */
const marches = (() => {
  let y = 0;
  return [...STEPS].reverse().map((s, r) => {
    const i = 4 - r;
    const m = { s, i, y, h: cardH({ title: s.one, text: [s.eraOne] }) };
    y += m.h + 6;
    return m;
  });
})();
const fin = marches[4].y + marches[4].h;
const narrowH = fin + 78;

function Narrow() {
  return (
    <>
      {marches.map(({ s, i, y, h }) => (
        <Card key={s.eraOne} x={0} y={y} w={232 + i * 16} h={h} tone="fig1" variant={i === 4 ? "plein" : "pale"} title={s.one} text={[s.eraOne]} align="start" />
      ))}
      <Txt x={2} y={fin + 28} anchor="start" muted italic lines={["Chaque marche s’ajoute aux", "précédentes, sans les", "remplacer."]} />
    </>
  );
}
