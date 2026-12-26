import { Card, cardH, Svg, Txt, Wire } from "../kit";

/** Chapitre 3 : une ligne du plan de suivi individualisé, d'après l'exemple fictif de Mme L.. */
const ACTUELLE = { title: ["Situation actuelle"], text: ["sans emploi depuis 4 ans ;", "6 ans d’expérience", "d’aide-soignante"] };
const SOUHAITEE = { title: ["Situation souhaitée"], text: ["« Je voudrais retravailler", "auprès de personnes âgées,", "à temps partiel. »"] };
const RESSOURCES = { title: ["Ressources et freins"], text: ["+ expérience, motivation", "− lenteur, peur de ne pas", "tenir le rythme"] };
const SOINS = { title: ["Soins proposés"], text: ["emploi accompagné ;", "remédiation cognitive", "(attention, vitesse) ;", "cumul de l’allocation", "handicap et d’un salaire"] };

export function LignePsi() {
  return (
    <Svg id="ligne-psi" h={370} narrow={{ h: narrowH, children: <Narrow /> }} title="Une ligne du plan de suivi individualisé (PSI)" desc="Domaine formation et emploi, exemple fictif de Mme L. Situation actuelle : sans emploi depuis quatre ans, six ans d’expérience d’aide-soignante. Situation souhaitée, avec ses mots : retravailler auprès de personnes âgées, à temps partiel. Ressources : expérience, motivation ; freins : lenteur, peur de ne pas tenir le rythme. Soins proposés : emploi accompagné, remédiation cognitive de l’attention et de la vitesse, point sur le cumul de l’allocation et d’un salaire.">
      <Txt x={0} y={20} size={19} title anchor="start">
        Domaine : formation et emploi
      </Txt>
      <Txt x={678} y={20} anchor="end" muted italic>
        Mme L., cas fictif
      </Txt>
      <Card x={0} y={36} w={316} h={130} {...ACTUELLE} />
      <Card x={364} y={36} w={316} h={130} tone="fig1" variant="plein" {...SOUHAITEE} />
      <Card x={0} y={208} w={316} h={162} tone="fig4" {...RESSOURCES} />
      <Card x={364} y={208} w={316} h={162} tone="fig1" {...SOINS} />
      <Wire pts={[[318, 101], [362, 101]]} />
      <Wire pts={[[522, 168], [522, 206]]} />
      <Wire pts={[[318, 289], [362, 289]]} />
    </Svg>
  );
}

/** Téléphone : la ligne se lit de haut en bas. */
const a = cardH(ACTUELLE);
const s = 66 + a + 24;
const r = s + cardH(SOUHAITEE) + 10;
const p = r + cardH(RESSOURCES) + 24;
const narrowH = p + cardH(SOINS);

function Narrow() {
  return (
    <>
      <Txt x={0} y={20} size={19} title anchor="start">
        Domaine : formation et emploi
      </Txt>
      <Txt x={0} y={46} anchor="start" muted italic>
        Mme L., cas fictif
      </Txt>
      <Card x={0} y={66} w={296} {...ACTUELLE} />
      <Wire pts={[[148, s - 22], [148, s - 2]]} />
      <Card x={0} y={s} w={296} tone="fig1" variant="plein" {...SOUHAITEE} />
      <Card x={0} y={r} w={296} tone="fig4" {...RESSOURCES} />
      <Wire pts={[[148, p - 22], [148, p - 2]]} />
      <Card x={0} y={p} w={296} tone="fig1" {...SOINS} />
    </>
  );
}
