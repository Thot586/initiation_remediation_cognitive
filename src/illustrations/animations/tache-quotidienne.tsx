import { Card, fade, net, Txt, Wire } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 7 : une tâche ordinaire (aller à un rendez-vous en bus) sollicite presque toutes les fonctions cognitives. */
const FUNCS = ["Mémoire épisodique", "Fonctions exécutives", "Mémoire de travail", "Attention", "Vitesse de traitement", "Cognition sociale"];
// fonctions sollicitées à chaque étape
const USES = [[0], [1], [2], [3, 4], [1], [5]];

/** Un bus de face, avec son numéro de ligne. */
function Bus({ x, y, n, on }: { x: number; y: number; n: string; on?: boolean }) {
  return (
    <g>
      <rect x={x + 10} y={y + 62} width={14} height={10} rx={3} className="f-bati" />
      <rect x={x + 54} y={y + 62} width={14} height={10} rx={3} className="f-bati" />
      <rect x={x} y={y} width={78} height={66} rx={12} className={`f-card f-card--${on ? "plein ton-fig1" : "contour ton-neutre"}`} />
      <rect x={x + 8} y={y + 8} width={62} height={30} rx={5} className="f-card f-card--contour ton-neutre" />
      <Txt x={x + 39} y={y + 31} size={22} title>
        {n}
      </Txt>
      <circle cx={x + 16} cy={y + 52} r={4.5} className="f-jour" />
      <circle cx={x + 62} cy={y + 52} r={4.5} className="f-jour" />
    </g>
  );
}

/** L'image de l'étape, dans un cadre de 296 × 200. */
function Picture({ i }: { i: number }) {
  switch (i) {
    case 0:
      return (
        <>
          <rect x={58} y={24} width={180} height={150} rx={10} className="f-card f-card--contour ton-neutre" />
          <path d="M59 34 q0 -9 9 -9 h160 q9 0 9 9 v24 h-178z" className="f-card f-card--pale ton-fig4" />
          <path d="M100 12 v26 M196 12 v26" className="f-croix f-croix--encre" />
          <Txt x={148} y={116} size={28} title>
            RDV 14 h
          </Txt>
          <Txt x={148} y={146} muted>
            jeudi
          </Txt>
        </>
      );
    case 1:
      return (
        <>
          <rect x={28} y={16} width={240} height={150} rx={10} className="f-card f-card--pale ton-fig4" />
          <path d="M58 136 C98 76 138 126 178 76 S214 42 232 42" className="f-trace" />
          <circle cx={58} cy={136} r={9} className="f-point ton-neutre" />
          <circle cx={236} cy={42} r={9} className="f-point ton-fig3" />
          <Txt x={148} y={192} muted>
            départ à 13 h 20
          </Txt>
        </>
      );
    case 2:
      return (
        <>
          <circle cx={164} cy={82} r={74} className="f-card f-card--contour ton-neutre" />
          <circle cx={100} cy={160} r={12} className="f-card f-card--contour ton-neutre" />
          <circle cx={78} cy={184} r={7} className="f-card f-card--contour ton-neutre" />
          <Txt x={164} y={72} size={19} muted>
            ligne
          </Txt>
          <Txt x={164} y={120} size={40} title>
            12
          </Txt>
        </>
      );
    case 3:
      return (
        <>
          {["7", "12", "21"].map((n, k) => (
            <g key={n} opacity={net(k === 1 ? 1 : 0)}>
              <Bus x={14 + k * 95} y={28 + (k % 2) * 36} n={n} on={k === 1} />
            </g>
          ))}
          <Txt x={148} y={180} muted>
            bruit, foule, plusieurs bus
          </Txt>
        </>
      );
    case 4:
      return (
        <>
          <Bus x={40} y={24} n="12" />
          <path d="M34 20 L124 96 M124 20 L34 96" className="f-croix" />
          <Wire pts={[[142, 60], [180, 60]]} tone="fig1" width={3} />
          <Bus x={196} y={24} n="21" on />
          <Txt x={148} y={146} bold lines={["plan B : la ligne 21,", "puis 5 minutes à pied"]} />
        </>
      );
    default:
      return (
        <>
          <path d="M26 18 h196 q10 0 10 10 v36 q0 10 -10 10 h-160 l-22 18 l4 -18 h-18 q-10 0 -10 -10 v-36 q0 -10 10 -10z" className="f-card f-card--contour ton-neutre" />
          <Txt x={124} y={52}>
            Pour aller au CMP ?
          </Txt>
          <path d="M60 108 h220 q10 0 10 10 v36 q0 10 -10 10 h-20 l4 18 l-24 -18 h-180 q-10 0 -10 -10 v-36 q0 -10 10 -10z" className="f-card f-card--pale ton-fig4" />
          <Txt x={170} y={142}>
            Tout droit, puis à gauche.
          </Txt>
        </>
      );
  }
}

/** Une fonction : sollicitée à cette étape (pleine), déjà sollicitée (pâle) ou pas encore. */
function Func({ t, i, x, y, w, h, lines }: { t: number; i: number; x: number; y: number; w: number; h: number; lines: string[] }) {
  const cur = stepIndex(tacheQuotidienne, t);
  const now = USES[cur].includes(i);
  const used = USES.slice(0, cur + 1).some((u) => u.includes(i));
  return <Card x={x} y={y} w={w} h={h} tone={used ? "fig1" : "neutre"} variant={now ? "plein" : used ? "pale" : "contour"} titleSize={17} title={lines} />;
}

/** L'image de l'étape en cours et son nom. */
function Stage({ t, x }: { t: number; x: number }) {
  const s = tacheQuotidienne.steps;
  const cur = stepIndex(tacheQuotidienne, t);
  const a = fade(t, s[cur].at, 0.6);
  return (
    <g transform={`translate(${x} 0)`}>
      <g key={cur} opacity={a}>
        <Picture i={cur} />
      </g>
      <Card x={0} y={204} w={296} h={42} variant="contour" title={[s[cur].title]} opacity={a} />
    </g>
  );
}

function Wide({ t }: { t: number }) {
  return (
    <>
      {FUNCS.map((f, i) => (
        <Func key={f} t={t} i={i} x={1} y={1 + i * 45} w={240} h={36} lines={[f]} />
      ))}
      <Stage t={t} x={320} />
    </>
  );
}

/* Téléphone : l'image de l'étape en haut, les six fonctions en dessous, sur deux colonnes. */
function Narrow({ t }: { t: number }) {
  return (
    <>
      <Stage t={t} x={0} />
      {FUNCS.map((f, i) => {
        const mots = f.split(" ");
        const lines = mots.length > 1 ? [mots.slice(0, -1).join(" "), mots[mots.length - 1]] : mots;
        return <Func key={f} t={t} i={i} x={1 + (i % 2) * 150} y={262 + Math.floor(i / 2) * 62} w={144} h={54} lines={lines} />;
      })}
    </>
  );
}

export const tacheQuotidienne: Scene = {
  id: "tache-quotidienne",
  title: "Aller à un rendez-vous en bus : toute la cognition au travail",
  desc: "Six fonctions s’allument les unes après les autres pendant une tâche ordinaire : se souvenir du rendez-vous, préparer le trajet, retenir le numéro de ligne, repérer son bus dans l’agitation, changer de plan quand le bus ne vient pas, demander son chemin.",
  w: 680,
  h: 272,
  duration: 33,
  steps: [
    { at: 0, title: "Penser au rendez-vous", caption: "Se souvenir qu’on a rendez-vous jeudi à 14 h : la mémoire épisodique. Quand elle flanche, on oublie des rendez-vous." },
    { at: 5.5, title: "Préparer le trajet", caption: "Choisir l’itinéraire et l’heure de départ : les fonctions exécutives, pour planifier." },
    { at: 11, title: "Retenir la ligne", caption: "Garder « ligne 12 » en tête en marchant jusqu’à l’arrêt : la mémoire de travail." },
    { at: 16.5, title: "Repérer son bus", caption: "Trier les informations dans le bruit et la foule, et réagir à temps : l’attention et la vitesse de traitement." },
    { at: 22, title: "Changer de plan", caption: "Le bus ne passe pas : il faut s’adapter. C’est la flexibilité, une autre fonction exécutive." },
    { at: 27.5, title: "Demander son chemin", caption: "Comprendre la réponse et l’intention de l’autre : la cognition sociale. Une tâche simple sollicite presque toutes les fonctions." }
  ],
  Frame: Wide,
  narrow: { w: 296, h: 442, Frame: Narrow }
};
