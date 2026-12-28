import { useMemo } from "react";
import { ESPACE_PRO } from "../../../markdown/adresses.mjs";
import { accueil, chapterContent, pageContent } from "../../content";
import { chapterById, chapters } from "../../data";
import { pageFile, parseRoute, routeHref } from "../../lib/router";
import { useAppState } from "../../lib/store";
import { PageInfoProvider } from "../../components/content/contexts";
import { PathMap } from "../../components/learning/PathMap";
import { Warmup } from "../../components/learning/widgets/Warmup";
import { ButtonLink, ButtonRow } from "../../components/ui/Button";
import { Piece } from "../../components/ui/Piece";

/** « 9 h 30 », à partir des durées « 45 min » des chapitres. */
function dureeTotale() {
  const min = chapters.reduce((a, c) => a + (parseInt(c.time, 10) || 0), 0);
  return `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60}` : ""}`;
}

/** « Oublis, erreurs, fatigue. Quelles fonctions sont touchées ? » : les mots-clés cèdent la place sur un petit écran. */
function Accroche({ texte }: { texte: string }) {
  const m = /^(.+[.…])\s(.+\?)$/.exec(texte);
  if (!m) return <>{texte}</>;
  return (
    <>
      <span className="carte__mots">{m[1]} </span>
      {m[2]}
    </>
  );
}

/** Un chapitre : sa pièce 3D dans une niche, son nom, sa question, sa durée. */
function Carte({ id, petite }: { id: string; petite?: boolean }) {
  const { plan } = chapterContent[id];
  return (
    <li>
      <a className={`carte lx-carte lx-carte--touche${petite ? " carte--petite" : ""}`} href={pageFile(id)}>
        <span className={`carte__niche lx-niche${petite ? " lx-niche--petite" : ""}`}>
          <Piece nom={plan.piece} />
        </span>
        <span className="carte__nom">{plan.nom}</span>{" "}
        <span className="carte__ph">
          <Accroche texte={plan.accroche} />
        </span>{" "}
        <span className="duree">{chapterById[id].time}</span>
      </a>
    </li>
  );
}

/** « S'exercer » : tests, cas et calculs, chaque ligne menant à sa page ou à son ancre. */
function Pratique() {
  return (
    <section className="etage" aria-labelledby="exercer">
      <h2 id="exercer">{accueil.pratique.titre}</h2>
      <div className="groupes pratique">
        {accueil.pratique.groupes.map((g) => (
          <section key={g.titre}>
            <h3 className="groupes__titre">{g.titre}</h3>
            <ul className="lignes">
              {g.liens.map((l) => (
                <li key={l.vers}>
                  <a className="ligne" href={routeHref(l.vers)}>
                    <span className="ligne__nom">{l.nom}</span> {l.duree && <span className="duree">{l.duree}</span>}{" "}
                    <span className="ligne__texte">{l.texte}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function Groupes({ sujet, petit }: { sujet: (typeof accueil.sujets)[number]; petit?: boolean }) {
  const Titre = petit ? "h3" : "h2";
  return (
    <div className={petit ? "groupes groupes--petits" : "groupes"}>
      {sujet.groupes.map((g) => (
        <section key={g.titre}>
          <Titre className="groupes__titre">{g.titre}</Titre>
          <ul>
            {g.chapitres.map((id) => (
              <Carte key={id} id={id} petite={petit} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* La reprise n'apparaît qu'avec un progrès ; sa place est réservée avant l'affichage (html[data-reprise]). */
function Reprise() {
  const resume = useAppState((s) => s.resume);
  const page = resume ? parseRoute(resume).page : "";
  return (
    <p className="reprise">
      {resume && chapterContent[page] && (
        <a href={routeHref(resume)}>Reprendre : {chapterContent[page].plan.nom}</a>
      )}
    </p>
  );
}

export function Home() {
  const [remediation, cadre] = accueil.sujets;
  const intro = pageContent.accueil;
  const info = useMemo(() => ({ id: "accueil", citeOrder: intro.citeOrder, extraRefs: [], takeaways: [] }), [intro]);
  const Body = intro.Body;

  return (
    <div className="accueil">
      <div className="premier" id={remediation.id}>
        <div className="accueil__tete">
          <h1 tabIndex={-1}>
            <span className="accueil__nom">Remédiation cognitive</span> {accueil.titre}
          </h1>
          <Reprise />
        </div>
        <p className="chapo">{accueil.chapo}</p>
        <Groupes sujet={remediation} />
      </div>

      <section className="etage" id={cadre.id} aria-labelledby="cadre">
        <h2 id="cadre">{cadre.titre}</h2>
        {cadre.intro && <p className="intro">{cadre.intro}</p>}
        <Groupes sujet={cadre} petit />
      </section>

      <Pratique />

      <section className="etage" aria-labelledby="madagascar">
        <h2 id="madagascar">{accueil.madagascar.titre}</h2>
        <p className="intro">{accueil.madagascar.texte}</p>
        <ButtonRow>
          <ButtonLink variant="ghost" href={ESPACE_PRO}>
            {accueil.madagascar.lien}
          </ButtonLink>
        </ButtonRow>
      </section>

      <section className="etage" aria-labelledby="ordre">
        <h2 id="ordre">Suivre tout le cours dans l’ordre</h2>
        <p className="intro">
          {chapters.length} chapitres, environ {dureeTotale()}. D’abord la réhabilitation, puis la remédiation.
        </p>
        <PathMap />
        <ButtonRow>
          <ButtonLink variant="ghost" href={pageFile(chapters[0].id)}>Commencer au premier chapitre</ButtonLink>
        </ButtonRow>
      </section>

      <section className="etage needs-js" aria-labelledby="echauffement">
        <h2 id="echauffement">Échauffement : 40 secondes</h2>
        <p className="intro">Un exercice comme en séance de remédiation. Il ne compte pas dans vos scores.</p>
        <Warmup />
      </section>

      <PageInfoProvider value={info}>
        <div className="etage prose">
          <Body />
        </div>
      </PageInfoProvider>
    </div>
  );
}
