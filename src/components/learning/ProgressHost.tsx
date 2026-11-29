import { useMemo } from "react";
import { chapters, selfItems } from "../../data";
import { buildDeck, dueCards } from "../../lib/leitner";
import { chapterStatus, firstScore, useAppState } from "../../lib/store";
import { cx, dateShort, pct, pctLabel } from "../../lib/text";
import { Dumbbell, type DumbbellRow } from "../charts/Charts";
import { ButtonLink } from "../ui/Button";
import { Icon } from "../ui/Icon";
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
  const next = chapters.find((c) => chapterStatus(s, c.id) !== "done");
  const pos = firstScore(s, "pos");
  const bilan = s.quizzes.bilan1;

  return (
    <div className="progress">
      <dl className="kpis">
        <div>
          <dt>Chapitres terminés</dt>
          <dd className="kpi__fig">
            <Ring value={done / chapters.length} />
            <b>{done}</b> <span>sur {chapters.length}</span>
          </dd>
          <dd className="kpi__next">
            {next ? <a href={routeHref(`${next.id}-avant`)}>Continuer avec le chapitre {next.n}</a> : "Tous les chapitres sont terminés"}
          </dd>
        </div>
        <div>
          <dt>Quiz de fin de chapitre</dt>
          <dd className="kpi__fig">
            <Ring value={mean ?? 0} />
            {mean == null ? (
              <span className="kpi__none">Aucun score</span>
            ) : (
              <>
                <b>{pctLabel(mean)}</b> <span>en moyenne</span>
              </>
            )}
          </dd>
          <dd className="kpi__next">
            {mean == null && next ? <a href={routeHref(`${next.id}-verifier`)}>Faire le quiz du chapitre {next.n}</a> : `${postScores.length} quiz sur ${chapters.length}`}
          </dd>
        </div>
        <div>
          <dt>Cartes à revoir aujourd’hui</dt>
          <dd className="kpi__fig">
            <span className="kpi__glyph" aria-hidden="true">
              <Icon name="cards" />
            </span>
            <b>{due}</b> <span>sur {deck.length}</span>
          </dd>
          <dd className="kpi__next">
            {due > 0 ? <a href={routeHref("revisions")}>Réviser maintenant</a> : deck.length ? "Rien à revoir aujourd’hui" : <a href={routeHref("revisions")}>Voir les révisions</a>}
          </dd>
        </div>
        <div>
          <dt>Évaluation finale</dt>
          <dd className="kpi__fig">
            <Ring value={s.exam.best ?? 0} />
            {s.exam.best == null ? (
              <span className="kpi__none">Aucun score</span>
            ) : (
              <>
                <b>{pct(s.exam.best)}</b> <span>sur 100</span>
              </>
            )}
          </dd>
          <dd className="kpi__next">
            {s.exam.best == null ? <a href={routeHref("final")}>Découvrir l’évaluation</a> : `${s.exam.history.length} passage(s)`}
          </dd>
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

/** Anneau de progression (décoratif : la valeur est écrite à côté). Il se remplit quand la valeur arrive. */
function Ring({ value }: { value: number }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg className="kpi__ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle className="kpi__track" cx="20" cy="20" r="16" />
      <circle className={cx("kpi__fill", v > 0 && "is-on")} cx="20" cy="20" r="16" pathLength={100} style={{ strokeDashoffset: 100 - v * 100 }} />
    </svg>
  );
}
