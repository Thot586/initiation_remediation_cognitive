import { useEffect, useMemo, useState, type SyntheticEvent } from "react";
import compiled from "virtual:contenu";
import { accueil, chapterContent } from "../../content";
import { MdContent } from "../../content/render";
import type { Fiche, MdNode, Plan } from "../../content/types";
import { chapterById } from "../../data";
import { demanderPublication } from "../../lib/publication";
import { getState, markTab, setResume, useAppState } from "../../lib/store";
import { parseRoute } from "../../lib/router";
import type { TabKey } from "../../types";
import { FilterProvider, NiveauContext, PageInfoProvider } from "../../components/content/contexts";
import { Scene } from "../../components/content/Scene";
import { Versions } from "../../components/content/Versions";
import { Piece } from "../../components/ui/Piece";
import { etat } from "../parcours";
import { Suite } from "../Suite";

const OUTILS = "@outils";
const idFiche = (id: string) => (id === OUTILS ? "outils" : id);

/** Les intertitres d'une partie passent sous son titre « h2 ». */
const sousTitres = (nodes: MdNode[]) =>
  nodes.map((n) => (typeof n !== "string" && "t" in n && /^h[23]$/.test(n.t) ? { ...n, t: `h${Number(n.t[1]) + 1}` } : n));

/** Marque une partie comme vue, et retient où reprendre. */
function vue(ch: string, part: TabKey) {
  markTab(ch, part);
  setResume(`${ch}-${part}`);
}

/** Une partie est vue quand elle reste 1 seconde à l'écran. */
function usePartiesLues(id: string) {
  useEffect(() => {
    const timers = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          window.clearTimeout(timers.get(e.target));
          if (e.isIntersecting) timers.set(e.target, window.setTimeout(() => vue(id, (e.target as HTMLElement).dataset.partie as TabKey), 1000));
        }
      },
      { rootMargin: "0px 0px -35% 0px" }
    );
    document.querySelectorAll("[data-partie]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [id]);
}

/** Identifiant de la partie en cours de lecture, pour le plan. */
function usePartieEnCours(ids: string[]) {
  const [ici, setIci] = useState("");
  useEffect(() => {
    let raf = 0;
    const suivre = () => {
      raf = 0;
      const seuil = window.innerHeight * 0.35;
      let trouve = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < seuil) trouve = id;
      }
      // En bas de page, les dernières parties ne montent pas jusqu'au seuil.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) trouve = ids[ids.length - 1];
      setIci(trouve);
    };
    const demander = () => {
      if (!raf) raf = window.requestAnimationFrame(suivre);
    };
    suivre();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
    };
  }, [ids]);
  return ici;
}

interface Entree {
  titre?: string;
  liens: { id: string; nom: string }[];
}

function entreesDuPlan(plan: Plan): Entree[] {
  return [
    { liens: [{ id: "cours", nom: "L’essentiel" }, { id: "avant", nom: "Situation de départ" }] },
    ...plan.groupes.map((g) =>
      g.fiches.every((f) => f.id === OUTILS)
        ? { liens: [{ id: "outils", nom: g.titre }] }
        : { titre: g.titre, liens: g.fiches.map((f) => ({ id: idFiche(f.id), nom: f.id === OUTILS ? g.titre : f.titre })) }
    ),
    {
      liens: [
        { id: "exercer", nom: "S’exercer" },
        { id: "verifier", nom: "Vérifier" },
        { id: "sources", nom: "Sources" }
      ]
    }
  ];
}

function ListePlan({ entrees, ici }: { entrees: Entree[]; ici: string }) {
  return (
    <>
      {entrees.map((e, i) => (
        <div key={i}>
          {e.titre && <p className="plan__groupe">{e.titre}</p>}
          <ul>
            {e.liens.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} aria-current={ici === l.id ? "location" : undefined}>
                  {l.nom}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

function PlanCours({ chapitre }: { chapitre: string }) {
  // L’accueil présente les ressources de remédiation en premier. Le parcours commence par la réhabilitation.
  return (
    <div className="plan-cours">
      <a href="index.html#ordre">Plan du cours</a>
      <ol>
        {[...accueil.sujets].reverse().map((sujet) => {
          const ici = sujet.groupes.some((groupe) => groupe.chapitres.includes(chapitre));
          return (
            <li key={sujet.id}>
              {ici ? <strong aria-current="step">{sujet.titre}</strong> : <a href={`index.html#${sujet.id}`}>{sujet.titre}</a>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Une fiche : titre, résumé, et le texte sous « En savoir plus » (affiché d'emblée pour ce qui touche à la sécurité). */
function CarteFiche({ fiche, onLire }: { fiche: Fiche; onLire: () => void }) {
  if (fiche.id === OUTILS)
    return (
      <div id="outils" className="outils-groupe">
        <p className="outils-groupe__intro">
          <MdContent nodes={fiche.titreLong} />
        </p>
        <NiveauContext value={4}>
          <MdContent nodes={fiche.corps} />
        </NiveauContext>
      </div>
    );
  // La compilation a déjà retiré le titre long et le sous-titre qui répètent le titre ou le résumé.
  const long = fiche.titreLong.length > 0;
  const corps = (
    <NiveauContext value={4}>
      {(long || fiche.sousTitre) && (
        <p className="fiche__long">
          {long && (
            <b>
              <MdContent nodes={fiche.titreLong} />
            </b>
          )}
          {long && fiche.sousTitre ? " : " : ""}
          {fiche.sousTitre}
        </p>
      )}
      <Versions id={fiche.id} corps={fiche.corps} />
    </NiveauContext>
  );
  return (
    <article className="fiche lx-carte" id={fiche.id} data-ouvre={fiche.visible ? undefined : true}>
      <h3>{fiche.titre}</h3>
      <p className="fiche__resume">{fiche.resume}</p>
      {fiche.scene && <Scene {...fiche.scene} />}
      {fiche.visible ? (
        <div className="fiche__corps">{corps}</div>
      ) : (
        <details onToggle={(e: SyntheticEvent<HTMLDetailsElement>) => e.currentTarget.open && onLire()}>
          <summary className="lx-touche lx-touche--petite">
            En savoir plus<span className="visually-hidden"> : {fiche.titre}</span>
          </summary>
          <div className="fiche__corps">{corps}</div>
        </details>
      )}
    </article>
  );
}

export function ChapterPage({ id }: { id: string }) {
  const ch = chapterById[id];
  const content = chapterContent[id];
  const { tabs } = compiled.chapters[id];
  const { plan } = content;
  const [situation, ...preparation] = tabs.avant;
  const statut = useAppState((s) => etat(s, id));
  const info = useMemo(() => ({ id, citeOrder: content.citeOrder, extraRefs: content.extraRefs, takeaways: content.takeaways }), [id, content]);
  const entrees = useMemo(() => entreesDuPlan(plan), [plan]);
  const ids = useMemo(() => entrees.flatMap((e) => e.liens.map((l) => l.id)), [entrees]);
  const ici = usePartieEnCours(ids);
  usePartiesLues(id);
  useEffect(demanderPublication, []);
  // Ouvrir le chapitre suffit pour y reprendre ; la partie déjà retenue pour lui reste.
  useEffect(() => {
    if (parseRoute(getState().resume ?? "").page !== id) setResume(id);
  }, [id]);
  const ouvert = (part: TabKey) => (e: SyntheticEvent<HTMLDetailsElement>) => {
    if (e.currentTarget.open) vue(id, part);
  };
  const lire = () => vue(id, "cours");
  const nRefs = content.citeOrder.length + content.extraRefs.length;

  return (
    <PageInfoProvider value={info}>
      <FilterProvider>
        <article className="chapitre" aria-labelledby="titre">
          <header className="tete">
            <div>
              <h1 id="titre" tabIndex={-1}>
                {plan.question}
              </h1>
              <p className="duree">
                Chapitre {ch.n}, {plan.nom}
                {statut && ` · ${statut}`}
              </p>
            </div>
            <span className="tete__niche lx-niche">
              <Piece nom={plan.piece} />
            </span>
          </header>

          <aside className="plan-cote">
            <nav aria-label="Place dans le cours">
              <PlanCours chapitre={id} />
            </nav>
            <nav aria-label="Dans ce chapitre">
              <p className="plan__titre">Dans ce chapitre</p>
              <ListePlan entrees={entrees} ici={ici} />
            </nav>
          </aside>

          <section id="cours" className="essentiel lx-carte lx-carte--grande" aria-labelledby="essentiel-titre">
            <h2 id="essentiel-titre" className="visually-hidden">
              L’essentiel
            </h2>
            <p className="essentiel__cle">{plan.cle}</p>
            <dl>
              {plan.points.map((p) => (
                <div key={p.terme}>
                  <dt>{p.terme}</dt>
                  <dd>{p.texte}</dd>
                </div>
              ))}
            </dl>
            <details onToggle={ouvert("cours")}>
              <summary className="lx-touche lx-touche--petite">L’essentiel en phrases complètes</summary>
              <div className="essentiel__phrases">
                <MdContent nodes={content.essentiel} />
              </div>
            </details>
          </section>

          <details className="plan-volet" data-plan-mobile>
            <summary className="lx-touche lx-touche--petite">Dans ce chapitre</summary>
            <nav aria-label="Plan du cours et du chapitre">
              <PlanCours chapitre={id} />
              <ListePlan entrees={entrees} ici={ici} />
            </nav>
          </details>

          <section id="avant" className="avant" data-ouvre aria-label="Situation de départ">
            <div className="prose"><MdContent nodes={situation ? [situation] : []} /></div>
            <details onToggle={ouvert("avant")}>
              <summary className="lx-touche lx-touche--petite">Objectifs et quiz de départ</summary>
              <div className="prose">
                <MdContent nodes={preparation} />
              </div>
            </details>
          </section>

          <div data-partie="cours">
            {plan.groupes.map((g) => (
              <section key={g.titre} className="groupe">
                <h2>{g.titre}</h2>
                {g.fiches.map((f) => (
                  <CarteFiche key={f.id} fiche={f} onLire={lire} />
                ))}
              </section>
            ))}
            {content.coursReste.length > 0 && (
              <div className="prose">
                <MdContent nodes={content.coursReste} />
              </div>
            )}
          </div>

          <section id="exercer" className="partie" data-partie="exercer">
            <h2>S’exercer</h2>
            <div className="prose">
              <MdContent nodes={sousTitres(tabs.exercer)} />
            </div>
          </section>
          <section id="verifier" className="partie" data-partie="verifier">
            <h2>Vérifier</h2>
            <div className="prose">
              <MdContent nodes={sousTitres(tabs.verifier)} />
            </div>
          </section>
          <section id="sources" className="partie" data-ouvre>
            <h2>Sources</h2>
            <details onToggle={ouvert("sources")}>
              <summary className="lx-touche lx-touche--petite">Voir les {nRefs} références du chapitre</summary>
              <div className="prose">
                <MdContent nodes={sousTitres(tabs.sources)} />
              </div>
            </details>
          </section>

          <nav aria-label="Place dans le cours après le chapitre">
            <PlanCours chapitre={id} />
          </nav>
          <Suite page={id} />
        </article>
      </FilterProvider>
    </PageInfoProvider>
  );
}
