import { useMemo } from "react";
import { adapter } from "../../../markdown/textes.mjs";
import { MdContent } from "../../content/render";
import type { MdNode } from "../../content/types";
import { choisir, useChoix, useVersions, type Choix } from "../../lib/publication";
import { LANGUES } from "../../lib/publication-forme";

const date = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** Change de version sans que la touche quitte sa place : les fiches plus haut changent de hauteur avec elle. */
function passer(v: Choix, touche: HTMLElement) {
  const avant = touche.getBoundingClientRect().top;
  choisir(v);
  window.requestAnimationFrame(() => window.scrollBy({ top: touche.getBoundingClientRect().top - avant, behavior: "instant" }));
}

/**
 * Texte d'une fiche : celui du cours, ou une version en ligne écrite à Madagascar. Seuls les textes adaptés changent ;
 * le reste, les schémas et les exercices restent en place. Sans JavaScript ou sans version, le texte du cours seul.
 */
export function Versions({ id, corps }: { id: string; corps: MdNode[] }) {
  const versions = useVersions(id);
  const choix = useChoix();
  const version = versions.find((v) => v.langue === choix);
  const adaptee = useMemo(() => version && adapter(corps, version.textes, version.langue), [corps, version]);
  return (
    <>
      {versions.length > 0 && (
        <div className="versions">
          <div className="versions__choix needs-js" role="group" aria-label="Version affichée">
            <button type="button" className="lx-touche lx-touche--petite" aria-pressed={!version} onClick={(e) => passer("origine", e.currentTarget)}>
              Version d’origine
            </button>
            {LANGUES.filter((l) => versions.some((v) => v.langue === l.code)).map((l) => (
              <button key={l.code} type="button" className="lx-touche lx-touche--petite" aria-pressed={version?.langue === l.code} onClick={(e) => passer(l.code, e.currentTarget)}>
                {l.nom}
              </button>
            ))}
          </div>
          {version && (
            <div className="versions__notes">
              <p>
                Version écrite par {version.auteur}, relue par {version.relecteur}, le {date(version.date)}.
              </p>
              <p>Les sources sont dans la version d’origine.</p>
              {adaptee!.orphelins > 0 && <p className="versions__revoir lx-creux lx-creux--garde">L’original a changé depuis. Les textes concernés sont ceux du cours.</p>}
            </div>
          )}
        </div>
      )}
      <div className="versions__texte">
        <MdContent nodes={adaptee ? adaptee.nodes : corps} />
      </div>
    </>
  );
}
