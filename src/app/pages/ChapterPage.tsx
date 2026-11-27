import { useEffect, useMemo } from "react";
import { chapterContent } from "../../content";
import { chapterById, chapters } from "../../data";
import { markTab, setResume, chapterStatus, useAppState } from "../../lib/store";
import { pctLabel } from "../../lib/text";
import { TAB_KEYS, type TabKey } from "../../types";
import { FilterProvider, PageInfoProvider } from "../../components/content/contexts";
import { ButtonLink } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Token } from "../../components/ui/Token";
import { routeHref } from "../../lib/router";

export const TAB_LABELS: Record<TabKey, string> = { avant: "Avant", cours: "Cours", exercer: "S’exercer", verifier: "Vérifier", sources: "Sources" };
const TAB_HINTS: Record<TabKey, string> = {
  avant: "objectifs et quiz d’amorçage",
  cours: "l’essentiel, puis le détail",
  exercer: "activités et cas",
  verifier: "quiz et fiche",
  sources: "références"
};

export function ChapterPage({ id, tab }: { id: string; tab: TabKey | null }) {
  const ch = chapterById[id];
  const content = chapterContent[id];
  const current: TabKey = tab ?? "avant";
  const status = useAppState((s) => chapterStatus(s, id));
  const visited = useAppState((s) => s.tabs[id]);
  const post = useAppState((s) => s.quizzes[`${id}-post`]);
  useEffect(() => {
    markTab(id, current);
    setResume(`${id}-${current}`);
  }, [id, current]);
  const info = useMemo(() => ({ id, citeOrder: content.citeOrder, extraRefs: content.extraRefs, takeaways: content.takeaways }), [id, content]);
  const Body = content.tabs[current];
  const idx = TAB_KEYS.indexOf(current);
  const prev = idx > 0 ? TAB_KEYS[idx - 1] : null;
  const next = idx < TAB_KEYS.length - 1 ? TAB_KEYS[idx + 1] : null;
  const nextCh = chapters[chapters.indexOf(ch) + 1];

  return (
    <PageInfoProvider value={info}>
      <article className="chapter" aria-labelledby={`${id}-title`}>
        <header className="chead">
          <Token shape={ch.shape} color={ch.color} className="chead__token" />
          <p className="chead__part">
            Partie {ch.part === 1 ? "I" : "II"}, chapitre {ch.n}
          </p>
          <h1 id={`${id}-title`} tabIndex={-1}>
            {ch.title}
          </h1>
          <p className="chead__desc">{ch.desc}</p>
          <p className="chead__meta">
            <span>
              <Icon name="clock" />
              Durée indicative : {ch.time}
            </span>
            <span className={`chead__status is-${status}`}>
              {status === "done" ? `Chapitre terminé, meilleur score ${post ? pctLabel(post.best) : ""}` : status === "half" ? "Chapitre commencé" : "Chapitre à découvrir"}
            </span>
          </p>
        </header>

        <nav className="stepper" aria-label="Étapes du chapitre">
          <ol>
            {TAB_KEYS.map((k, i) => (
              <li key={k} data-visited={visited?.[k] ? "true" : "false"}>
                <a href={routeHref(`${id}-${k}`)} aria-current={k === current ? "step" : undefined}>
                  <span className="stepper__n">{i + 1}</span>
                  <span className="stepper__label">
                    {TAB_LABELS[k]}
                    <span className="stepper__hint">{TAB_HINTS[k]}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="prose" id={`${id}-panel`}>
          {current === "cours" && <CourseTools />}
          <FilterProvider key={current}>
            <Body />
          </FilterProvider>
        </div>

        <nav className="stepnav" aria-label="Étape suivante ou précédente">
          {prev ? (
            <ButtonLink variant="ghost" href={routeHref(`${id}-${prev}`)} icon="chevronLeft">
              {TAB_LABELS[prev]}
            </ButtonLink>
          ) : (
            <span />
          )}
          {next ? (
            <ButtonLink href={routeHref(`${id}-${next}`)} iconAfter="chevronRight">
              Étape suivante : {TAB_LABELS[next]}
            </ButtonLink>
          ) : ch.n === 5 ? (
            <ButtonLink href={routeHref("bilan1")} iconAfter="chevronRight">
              Faire le bilan de la partie I
            </ButtonLink>
          ) : nextCh ? (
            <ButtonLink href={routeHref(`${nextCh.id}-avant`)} iconAfter="chevronRight">
              Chapitre suivant : {nextCh.short}
            </ButtonLink>
          ) : (
            <ButtonLink href={routeHref("final")} iconAfter="chevronRight">
              Passer l’évaluation finale
            </ButtonLink>
          )}
        </nav>
      </article>
    </PageInfoProvider>
  );
}

/** Ouvrir ou replier toutes les sections du cours d'un coup. */
function CourseTools() {
  const toggle = (open: boolean) => document.querySelectorAll<HTMLDetailsElement>(".chapter .prose > details.acc").forEach((d) => (d.open = open));
  return (
    <p className="course-tools">
      <button type="button" className="linkbtn" onClick={() => toggle(true)}>
        <Icon name="plus" />
        Tout déplier
      </button>
      <button type="button" className="linkbtn" onClick={() => toggle(false)}>
        <Icon name="up" />
        Tout replier
      </button>
    </p>
  );
}
