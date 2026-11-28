import { useMemo } from "react";
import { chapters, selfItems } from "../../data";
import { buildDeck, dueCards } from "../../lib/leitner";
import { chapterStatus, firstScore, useAppState } from "../../lib/store";
import { dateShort, pct, pctLabel } from "../../lib/text";
import { Dumbbell, type DumbbellRow } from "../charts/Charts";
import { ButtonLink } from "../ui/Button";
import { Token } from "../ui/Token";
import { SelfAssessment } from "./SelfAssessment";
import { routeHref } from "../../lib/router";

/** Tableau de bord : chapitres, quiz avant et après, révisions, évaluation, sentiment de compétence. */
export function ProgressHost() {
  const s = useAppState((x) => x);
  const deck = useMemo(() => buildDeck(s.flash), [s.flash]);
  const due = dueCards(deck).length;
  const done = chapters.filter((c) => chapterStatus(s, c.id) === "done").length;
  const postScores = chapters.map((c) => s.quizzes[`${c.id}-post`]).filter((r) => r?.done);
  const mean = postScores.length ? postScores.reduce((a, r) => a + (r?.best ?? 0), 0) / postScores.length : null;

  const rows: DumbbellRow[] = chapters.map((c) => ({
    key: c.id,
    plain: `Chapitre ${c.n}. ${c.short}`,
    label: (
      <a href={routeHref(`${c.id}-avant`)} className="db__link-label">
        <Token shape={c.shape} color={c.color} state={chapterStatus(s, c.id)} />
        <span>
          {c.n}. {c.short}
        </span>
      </a>
    ),
    before: firstScore(s, `${c.id}-pre`),
    after: s.quizzes[`${c.id}-post`]?.done ? s.quizzes[`${c.id}-post`].best : null
  }));
  const selfRows: DumbbellRow[] = selfItems.map((t, i) => ({
    key: String(i),
    plain: t,
    label: <span className="db__text">{t}</span>,
    before: s.self.before?.[i] ?? null,
    after: s.self.after?.[i] ?? null
  }));
  const pos = firstScore(s, "pos");
  const bilan = s.quizzes.bilan1;

  return (
    <div className="progress">
      <dl className="kpis">
        <div>
          <dt>Chapitres terminés</dt>
          <dd>
            {done} <span>sur {chapters.length}</span>
          </dd>
        </div>
        <div>
          <dt>Moyenne des quiz de fin de chapitre</dt>
          <dd>{mean == null ? <span>pas encore</span> : pctLabel(mean)}</dd>
        </div>
        <div>
          <dt>Cartes à revoir aujourd’hui</dt>
          <dd>
            {due} <span>sur {deck.length}</span>
          </dd>
        </div>
        <div>
          <dt>Évaluation finale</dt>
          <dd>{s.exam.best == null ? <span>pas encore</span> : `${pct(s.exam.best)} / 100`}</dd>
        </div>
      </dl>

      <h2>Quiz d’amorçage et quiz de fin de chapitre</h2>
      <p className="small">Pour chaque chapitre : premier score du quiz d’amorçage et meilleur score du quiz de fin de chapitre. L’écart indique le chemin parcouru.</p>
      <Dumbbell rows={rows} beforeName="Avant le cours" afterName="Après le cours" />

      <h2>Tests transversaux</h2>
      <ul className="facts">
        <li>
          Test de positionnement : <b>{pos == null ? "pas encore fait" : pctLabel(pos)}</b>
        </li>
        <li>
          Bilan de la partie I : <b>{bilan?.done ? pctLabel(bilan.best) : "pas encore fait"}</b>
        </li>
        <li>
          Évaluation finale :{" "}
          <b>{s.exam.history.length ? s.exam.history.map((h) => `${dateShort(h.at)} : ${pct(h.score)}/100`).join(" ; ") : "pas encore passée"}</b>
        </li>
      </ul>
      {due > 0 && (
        <ButtonLink href={routeHref("revisions")} icon="cards" variant="ghost">
          Réviser les {due} carte(s) du jour
        </ButtonLink>
      )}

      <h2>Sentiment de compétence</h2>
      <p className="small">Échelle de 1 (pas du tout capable) à 5 (tout à fait capable), au début et à la fin du module.</p>
      <Dumbbell rows={selfRows} beforeName="Début" afterName="Fin" min={1} max={5} unit="" />
      <h3>Auto-évaluation de fin de module</h3>
      <SelfAssessment which="after" />
    </div>
  );
}
