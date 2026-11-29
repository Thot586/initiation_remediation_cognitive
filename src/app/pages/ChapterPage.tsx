import { useEffect, useMemo, useRef, useState } from "react";
import { chapterContent } from "../../content";
import { chapterById, chapters } from "../../data";
import { markTab, setResume, chapterStatus, useAppState } from "../../lib/store";
import { cx, pctLabel } from "../../lib/text";
import { TAB_KEYS, TAB_LABELS, type TabKey } from "../../types";
import { FilterProvider, PageInfoProvider } from "../../components/content/contexts";
import { ButtonLink } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Token } from "../../components/ui/Token";
import { routeHref } from "../../lib/router";

export { TAB_LABELS };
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
  // Repère dans le module : une lettre par chapitre (d terminé, h commencé, e à faire), chaîne stable pour le magasin.
  const marks = useAppState((s) => chapters.map((c) => chapterStatus(s, c.id)[0]).join(""));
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

  /* Repère permanent : quand l'en-tête du chapitre quitte l'écran, la barre d'étapes rappelle le chapitre. */
  const headRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = headRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const top = (document.querySelector(".topbar") as HTMLElement | null)?.offsetHeight ?? 56;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < top), {
      rootMargin: `-${top}px 0px 0px 0px`
    });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  return (
    <PageInfoProvider value={info}>
      <article className="chapter" aria-labelledby={`${id}-title`}>
        <header className="chead" ref={headRef}>
          <Token shape={ch.shape} color={ch.color} state={status} className="chead__token" />
          <p className="chead__part">
            Partie {ch.part === 1 ? "I" : "II"}, chapitre {ch.n} sur {chapters.length}
          </p>
          <h1 id={`${id}-title`} tabIndex={-1}>
            {ch.title}
          </h1>
          <p className="chead__meta">
            <span>
              <Icon name="clock" />
              {ch.time}
            </span>
            <span className={`chead__status is-${status}`}>
              {status === "done" ? `Terminé, meilleur score ${post ? pctLabel(post.best) : ""}` : status === "half" ? "Commencé" : "À découvrir"}
            </span>
            <span className="chead__repere" aria-hidden="true" title={`Chapitre ${ch.n} sur ${chapters.length}`}>
              {chapters.map((c, i) => (
                <i key={c.id} data-st={marks[i]} className={cx(c.id === id && "is-here", i > 0 && c.part !== chapters[i - 1].part && "is-part")} />
              ))}
            </span>
          </p>
        </header>

        <nav className={cx("ctabs", stuck && "is-stuck")} aria-label={`Étapes du chapitre ${ch.n}`}>
          <p className="ctabs__ctx" aria-hidden="true">
            <Token shape={ch.shape} color={ch.color} state={status} />
            <span className="ctabs__ch">Chapitre {ch.n}</span>
            <span className="ctabs__title">{ch.title}</span>
          </p>
          <ol>
            {TAB_KEYS.map((k, i) => {
              const seen = !!visited?.[k] && k !== current;
              return (
                <li key={k}>
                  <a href={routeHref(`${id}-${k}`)} aria-current={k === current ? "page" : undefined} data-seen={seen ? "true" : undefined}>
                    <span className="ctabs__n" aria-hidden="true">
                      {seen ? <Icon name="check" /> : i + 1}
                    </span>
                    <span className="ctabs__label">{TAB_LABELS[k]}</span>
                    {k === current && <span className="ctabs__mark" aria-hidden="true" />}
                    <span className="visually-hidden">
                      , {TAB_HINTS[k]}
                      {seen ? ", déjà vu" : ""}
                    </span>
                  </a>
                </li>
              );
            })}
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
