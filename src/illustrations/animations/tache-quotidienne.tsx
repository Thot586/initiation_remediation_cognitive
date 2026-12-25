import { useContext } from "react";
import { Box, fade, Label, TextMin } from "../kit";
import { stepIndex, type Scene } from "./types";

/* Chapitre 7 : une tâche ordinaire (aller à un rendez-vous en bus) sollicite presque toutes les fonctions cognitives. */
const FUNCS = ["Mémoire épisodique", "Fonctions exécutives", "Mémoire de travail", "Attention", "Vitesse de traitement", "Cognition sociale"];
// fonctions sollicitées à chaque étape
const USES = [[0], [1], [2], [3, 4], [1], [5]];

/** Silhouette simple : une tête et des épaules. */
function Person({ x, y, tone }: { x: number; y: number; tone: "plain" | "blue" }) {
  return (
    <g>
      <circle cx={x} cy={y - 18} r={16} className={`fig-box fig-${tone}`} />
      <path d={`M${x - 30} ${y + 34} q0 -30 30 -30 q30 0 30 30z`} className={`fig-box fig-${tone}`} />
    </g>
  );
}

function Picture({ i }: { i: number }) {
  // Téléphone : les lettres grossissent, les bulles de la dernière image aussi.
  const etroit = useContext(TextMin) > 0;
  switch (i) {
    case 0:
      return (
        <g>
          <rect x={300} y={60} width={150} height={130} rx={10} className="fig-box fig-plain" />
          <path d="M300 92 h150 M330 50 v20 M420 50 v20" className="fig-line" strokeWidth={3} />
          <Label x={375} y={140} size={22} weight={700}>
            RDV 14 h
          </Label>
          <Label x={375} y={168} size={14} muted>
            jeudi
          </Label>
        </g>
      );
    case 1:
      return (
        <g>
          <rect x={270} y={60} width={220} height={150} rx={10} className="fig-box fig-blue" />
          <path d="M300 180 C340 120 380 170 420 110 S460 80 470 80" className="fig-stroke fig-ink" strokeWidth={3} strokeDasharray="7 6" />
          <circle cx={300} cy={180} r={8} className="fig-dot fig-ink" />
          <circle cx={470} cy={80} r={8} className="fig-dot fig-red" />
          <Label x={380} y={232} size={14} muted>
            départ à 13 h 20
          </Label>
        </g>
      );
    case 2:
      return (
        <g>
          <circle cx={380} cy={130} r={66} className="fig-box fig-plain" />
          <circle cx={326} cy={206} r={12} className="fig-box fig-plain" />
          <circle cx={310} cy={226} r={7} className="fig-box fig-plain" />
          <Label x={380} y={124} size={16} muted>
            ligne
          </Label>
          <Label x={380} y={156} size={34} weight={700}>
            12
          </Label>
        </g>
      );
    case 3:
      return (
        <g>
          {[0, 1, 2].map((k) => (
            <g key={k} opacity={k === 1 ? 1 : 0.45}>
              <rect x={276 + k * 74} y={86 + (k % 2) * 30} width={66} height={44} rx={8} className={`fig-box fig-${k === 1 ? "green" : "plain"}`} strokeWidth={k === 1 ? 3 : 2} />
              <Label x={309 + k * 74} y={114 + (k % 2) * 30} size={18} weight={700}>
                {["7", "12", "21"][k]}
              </Label>
            </g>
          ))}
          <Label x={380} y={200} size={14} muted>
            bruit, foule, plusieurs bus
          </Label>
        </g>
      );
    case 4:
      return (
        <g>
          <rect x={290} y={70} width={84} height={56} rx={8} className="fig-box fig-plain" />
          <Label x={332} y={106} size={20} weight={700}>
            12
          </Label>
          <path d="M282 62 L382 134 M382 62 L282 134" className="fig-stroke fig-red" strokeWidth={4} />
          <path d="M400 100 h50 l-12 -10 M450 100 l-12 10" className="fig-stroke fig-ink" strokeWidth={3} />
          <Label x={380} y={172} size={15} weight={700}>
            plan B : la ligne 21,
          </Label>
          <Label x={380} y={192} size={15} weight={700}>
            puis 5 minutes à pied
          </Label>
        </g>
      );
    default:
      return (
        <g>
          <Person x={318} y={150} tone="plain" />
          <Person x={442} y={150} tone="blue" />
          <rect x={etroit ? 250 : 262} y={58} width={etroit ? 180 : 156} height={44} rx={18} className="fig-box fig-plain" />
          <path d="M312 100 L326 100 L318 112" className="fig-box fig-plain" />
          <Label x={340} y={85} size={13.5}>
            Pour aller au CMP ?
          </Label>
          <rect x={etroit ? 335 : 352} y={196} width={etroit ? 224 : 190} height={44} rx={18} className="fig-box fig-blue" />
          <path d="M440 198 L454 198 L448 188" className="fig-box fig-blue" />
          <Label x={447} y={223} size={13.5}>
            Tout droit, puis à gauche.
          </Label>
        </g>
      );
  }
}

export const tacheQuotidienne: Scene = {
  id: "tache-quotidienne",
  title: "Aller à un rendez-vous en bus : toute la cognition au travail",
  desc: "Six fonctions s’allument les unes après les autres pendant une tâche ordinaire : se souvenir du rendez-vous, préparer le trajet, retenir le numéro de ligne, repérer son bus dans l’agitation, changer de plan quand le bus ne vient pas, demander son chemin.",
  w: 560,
  h: 300,
  duration: 33,
  steps: [
    { at: 0, title: "Penser au rendez-vous", caption: "Se souvenir qu’on a rendez-vous jeudi à 14 h : la mémoire épisodique. Quand elle flanche, on oublie des rendez-vous." },
    { at: 5.5, title: "Préparer le trajet", caption: "Choisir l’itinéraire et l’heure de départ : les fonctions exécutives, pour planifier." },
    { at: 11, title: "Retenir la ligne", caption: "Garder « ligne 12 » en tête en marchant jusqu’à l’arrêt : la mémoire de travail." },
    { at: 16.5, title: "Repérer son bus", caption: "Trier les informations dans le bruit et la foule, et réagir à temps : l’attention et la vitesse de traitement." },
    { at: 22, title: "Changer de plan", caption: "Le bus ne passe pas : il faut s’adapter. C’est la flexibilité, une autre fonction exécutive." },
    { at: 27.5, title: "Demander son chemin", caption: "Comprendre la réponse et l’intention de l’autre : la cognition sociale. Une tâche simple sollicite presque toutes les fonctions." }
  ],
  Frame({ t }) {
    const s = tacheQuotidienne.steps;
    const cur = stepIndex(tacheQuotidienne, t);
    const used = new Set(USES.slice(0, cur + 1).flat());
    const now = new Set(USES[cur]);
    return (
      <>
        {FUNCS.map((f, i) => {
          const active = now.has(i);
          const on = used.has(i);
          return (
            <g key={f}>
              <rect x={10} y={14 + i * 46} width={214} height={38} rx={19} className={`fig-box fig-${active ? "violet" : on ? "blue" : "plain"}${active ? " is-strong" : ""}`} opacity={on ? 1 : 0.55} />
              <Label x={117} y={39 + i * 46} size={14.5} weight={active ? 700 : 400}>
                {f}
              </Label>
            </g>
          );
        })}
        <g key={cur} opacity={fade(t, s[cur].at, 0.6)}>
          <Picture i={cur} />
        </g>
        <Box x={250} y={252} w={300} h={40} tone="plain" title={[s[cur].title]} size={15} r={20} opacity={fade(t, s[cur].at, 0.5)} />
      </>
    );
  }
};

/* Téléphone : l'image de l'étape en haut, les six fonctions en dessous, sur deux colonnes. */
function NarrowFrame({ t }: { t: number }) {
  const s = tacheQuotidienne.steps;
  const cur = stepIndex(tacheQuotidienne, t);
  const used = new Set(USES.slice(0, cur + 1).flat());
  const now = new Set(USES[cur]);
  return (
    <>
      <g key={cur} opacity={fade(t, s[cur].at, 0.6)} transform="translate(-245 -50)">
        <Picture i={cur} />
      </g>
      <Box x={0} y={204} w={320} h={40} tone="plain" title={[s[cur].title]} r={20} opacity={fade(t, s[cur].at, 0.5)} />
      {FUNCS.map((f, i) => {
        const active = now.has(i);
        const on = used.has(i);
        const x = (i % 2) * 162;
        const y = 254 + Math.floor(i / 2) * 60;
        const mots = f.split(" ");
        const lines = mots.length > 1 ? [mots.slice(0, -1).join(" "), mots[mots.length - 1]] : mots;
        return (
          <g key={f}>
            <rect x={x} y={y} width={158} height={54} rx={20} className={`fig-box fig-${active ? "violet" : on ? "blue" : "plain"}${active ? " is-strong" : ""}`} opacity={on ? 1 : 0.55} />
            <Label x={x + 79} y={y + (lines.length > 1 ? 23 : 33)} weight={active ? 700 : 400} lines={lines} />
          </g>
        );
      })}
    </>
  );
}
tacheQuotidienne.narrow = { w: 320, h: 430, Frame: NarrowFrame };
