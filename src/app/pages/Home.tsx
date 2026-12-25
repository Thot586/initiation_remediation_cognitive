import { useMemo } from "react";
import { pageContent } from "../../content";
import { chapterById } from "../../data";
import { parseRoute, routeHref } from "../../lib/router";
import { useAppState } from "../../lib/store";
import { PageInfoProvider } from "../../components/content/contexts";
import { Warmup } from "../../components/learning/widgets/Warmup";
import { PathMap } from "../../components/learning/PathMap";
import { ButtonLink, ButtonRow } from "../../components/ui/Button";
import { TrailSheet } from "../Trail";
import { TAB_LABELS } from "./ChapterPage";

export function Home() {
  const resume = useAppState((s) => s.resume);
  const posDone = useAppState((s) => !!s.quizzes.pos?.done);
  const intro = pageContent.accueil;
  const info = useMemo(() => ({ id: "accueil", citeOrder: intro.citeOrder, extraRefs: [], takeaways: [] }), [intro]);
  const r = resume ? parseRoute(resume) : null;
  const resumeCh = r ? chapterById[r.page] : null;
  const Body = intro.Body;

  return (
    <div className="home">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero__text">
          <p className="hero__kicker">Module d’autoformation pour les professionnels de la réhabilitation psychosociale</p>
          <h1 id="home-title" tabIndex={-1}>
            Initiation à la remédiation cognitive
          </h1>
          <p className="hero__lead">
            On commence par la réhabilitation psychosociale et le rétablissement, puis on apprend à repérer, évaluer et entraîner la cognition. Chaque chapitre
            s’ouvre et se ferme par un quiz : vous voyez ce que vous avez appris.
          </p>
          <ButtonRow>
            {resumeCh && r ? (
              <ButtonLink href={routeHref(resume ?? "")} iconAfter="chevronRight">
                Reprendre : chapitre {resumeCh.n}, {TAB_LABELS[r.tab ?? "avant"].toLowerCase()}
              </ButtonLink>
            ) : (
              <ButtonLink href={routeHref(posDone ? "ch1-avant" : "positionnement")} iconAfter="chevronRight">
                {posDone ? "Commencer le chapitre 1" : "Commencer par le test de positionnement"}
              </ButtonLink>
            )}
            <ButtonLink variant="ghost" href={routeHref(resumeCh ? "progres" : "ch1-avant")}>
              {resumeCh ? "Voir mes progrès" : "Aller au chapitre 1"}
            </ButtonLink>
          </ButtonRow>
        </div>
        <TrailSheet />
      </section>

      <section className="sheet parcours-sheet" aria-labelledby="parcours-title">
        <div className="sheet__head">
          <h2 id="parcours-title">Le parcours</h2>
          <p className="small">
            Deux parties qui se répondent : la première installe le cadre (pourquoi et comment on accompagne le rétablissement), la seconde détaille un outil
            central de ce cadre, la remédiation cognitive.
          </p>
        </div>
        <PathMap />
      </section>

      <section className="sheet warmup-sheet" aria-labelledby="warmup-title">
        <div className="sheet__head">
          <h2 id="warmup-title">Échauffement : quarante secondes</h2>
          <p className="small">Un exercice comme on en propose en séance de remédiation. Il ne compte pas dans vos scores.</p>
        </div>
        <Warmup />
      </section>

      <PageInfoProvider value={info}>
        <div className="prose home__prose">
          <Body />
        </div>
      </PageInfoProvider>
    </div>
  );
}
