import { useEffect, useState, type ReactNode } from "react";
import { MdContent } from "../../content/render";
import type { Adaptation } from "../../content/types";

const date = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/**
 * Texte d'une fiche adaptée à un pays : 2 boutons font passer de la version d'origine à la version adaptée.
 * Sans JavaScript, les 2 versions se suivent.
 */
export function Versions({ adaptations, children }: { adaptations: Adaptation[]; children: ReactNode }) {
  const [monte, setMonte] = useState(false);
  const [adaptee, setAdaptee] = useState(false);
  useEffect(() => setMonte(true), []);
  if (!adaptations.length) return <>{children}</>;
  const a = adaptations[0];
  return (
    <div className="versions">
      <div className="versions__choix needs-js" role="group" aria-label="Version affichée">
        <button type="button" className="lx-touche lx-touche--petite" aria-pressed={!adaptee} onClick={() => setAdaptee(false)}>
          Version d’origine
        </button>
        <button type="button" className="lx-touche lx-touche--petite" aria-pressed={adaptee} onClick={() => setAdaptee(true)}>
          Version Madagascar
        </button>
      </div>
      <div hidden={monte && adaptee}>{children}</div>
      <div hidden={monte && !adaptee} lang={a.langue}>
        <p className="versions__auteur" lang="fr">
          Version Madagascar écrite par {a.auteur}
          {a.relecteur ? `, relue par ${a.relecteur}` : ""}, le {date(a.date)}.
        </p>
        {a.aRevoir && (
          <p className="versions__revoir lx-creux lx-creux--garde" lang="fr">
            L’original a changé depuis.
          </p>
        )}
        <MdContent nodes={a.corps} />
      </div>
    </div>
  );
}
