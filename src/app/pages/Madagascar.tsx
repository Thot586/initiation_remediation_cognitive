import { useEffect } from "react";
import { madagascar, outils } from "../../content";
import type { LigneMadagascar, Outil } from "../../content/types";
import { chapterById } from "../../data";
import { choisir, choixActuel, demanderPublication, usePublication, versionsDe } from "../../lib/publication";
import type { VersionEnLigne } from "../../lib/publication-forme";
import { pageFile, routeHref } from "../../lib/router";

const parId = new Map(outils.map((o) => [o.id, o]));
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const ancreOutil = (id: string) => `droits-${id}`;

/** Le lien vers une version en ligne ouvre la fiche sur elle, sauf si une de ses versions est déjà choisie. */
const voirLaVersion = (versions: VersionEnLigne[]) => () => {
  if (!versions.some((v) => v.langue === choixActuel())) choisir(versions[0].langue);
};

/** Une chose à traduire ou à adapter : son état en un mot, ses droits, sa fiche et ses outils. */
function Ligne({ ligne, versions }: { ligne: LigneMadagascar; versions?: VersionEnLigne[] }) {
  const fiche = routeHref(`${ligne.chapitre}#${ligne.fiche}`);
  // Deux outils de même sigle ne sont nommés qu'une fois.
  const lies = new Map(ligne.outils.map((id) => [parId.get(id)?.sigle ?? parId.get(id)?.nom, id]));
  const etat = madagascar.etats[versions ? "adapte" : ligne.etat];
  return (
    <li id={ligne.id}>
      <h3>{ligne.nom}</h3>
      <p className="mada__etat">
        {versions ? (
          <a href={fiche} onClick={voirLaVersion(versions)}>
            {etat}
            <span className="visually-hidden"> : {ligne.nom}</span>
          </a>
        ) : (
          etat
        )}
      </p>
      <p>{ligne.texte}</p>
      <p className="mada__droits">
        Droits : {minuscule(ligne.droits)}.
        {lies.size > 0 && (
          <>
            {" "}
            Outils :{" "}
            {[...lies].map(([nom, id], i) => (
              <span key={id}>
                {i > 0 && ", "}
                <a href={`#${ancreOutil(id)}`}>{nom}</a>
              </span>
            ))}
            .
          </>
        )}
      </p>
      <p className="mada__liens">
        <a href={fiche}>
          Voir au chapitre {chapterById[ligne.chapitre]?.n}
          <span className="visually-hidden"> : {ligne.nom}</span>
        </a>
      </p>
    </li>
  );
}

/** Un outil cité : ses droits en un mot, sa condition, où le cours en parle. */
function LigneOutil({ outil: o }: { outil: Outil }) {
  const { droits, types } = madagascar.outils;
  const court = o.sigle && o.sigle !== o.nom ? o.sigle : "";
  const nom = o.sigle ?? o.nom;
  return (
    <li id={ancreOutil(o.id)}>
      <h3>{court ? `${court} : ${o.nom}` : o.nom}</h3>
      <p>
        {types[o.type]}. Droits : {minuscule(droits[o.droits].nom)}.
        {(o.etatMadagascar === "a-traduire" || o.etatMadagascar === "a-adapter") && ` ${madagascar.etats[o.etatMadagascar]}.`}
      </p>
      {o.condition && <p>{o.condition}</p>}
      <p className="mada__liens">
        <a href={routeHref(`${o.chapitre}#${o.fiche}`)}>
          Voir au chapitre {chapterById[o.chapitre]?.n}
          <span className="visually-hidden"> : {nom}</span>
        </a>
        {o.lien && (
          <a href={o.lien} rel="noreferrer">
            Site officiel<span className="visually-hidden"> : {nom}</span>
          </a>
        )}
      </p>
    </li>
  );
}

/** Ce qui sera traduit et adapté à Madagascar (contenu/madagascar.json). */
export function Madagascar() {
  const { titre, chapo, groupes, exemple, tests } = madagascar;
  const ligne = groupes.flatMap((g) => g.lignes).find((l) => l.id === exemple.ligne);
  const enLigne = usePublication();
  const adaptee = ligne && versionsDe(enLigne, ligne.fiche);
  useEffect(demanderPublication, []);
  return (
    <article className="page mada-page">
      <p className="retour">
        <a href={pageFile("accueil")}>Le cours</a>
      </p>
      <h1 tabIndex={-1}>{titre}</h1>
      <p className="chapo">{chapo}</p>

      {groupes.map((g) => (
        <section key={g.titre} className="groupe">
          <h2>{g.titre}</h2>
          <ul className="mada">
            {g.lignes.map((l) => (
              <Ligne key={l.id} ligne={l} versions={versionsDe(enLigne, l.fiche)} />
            ))}
          </ul>
        </section>
      ))}

      <section className="groupe">
        <h2>{exemple.titre}</h2>
        <div className="mada__versions">
          <div>
            <h3>{exemple.origine.titre}</h3>
            <p>{exemple.origine.texte}</p>
          </div>
          <div>
            <h3>{exemple.adaptee.titre}</h3>
            {ligne && adaptee ? (
              <p>
                <a href={routeHref(`${ligne.chapitre}#${ligne.fiche}`)} onClick={voirLaVersion(adaptee)}>
                  {exemple.adaptee.lien}
                </a>
              </p>
            ) : (
              <p className="mada__attente">{exemple.adaptee.attente}</p>
            )}
          </div>
        </div>
        <p>{exemple.note}</p>
      </section>

      <section className="groupe">
        <h2>{tests.titre}</h2>
        <p className="lx-creux lx-creux--garde">{tests.texte}</p>
      </section>

      <section className="groupe" data-ouvre id="outils-droits">
        <details>
          <summary className="lx-touche">{madagascar.outils.titre.replace("{n}", String(outils.length))}</summary>
          <dl className="defs">
            {Object.entries(madagascar.outils.droits).map(([id, d]) => (
              <div key={id}>
                <dt>{d.nom}</dt>
                <dd>{d.sens}</dd>
              </div>
            ))}
          </dl>
          <ul className="mada">
            {outils.map((o) => (
              <LigneOutil key={o.id} outil={o} />
            ))}
          </ul>
        </details>
      </section>
    </article>
  );
}
