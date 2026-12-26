import { useMemo } from "react";
import { chapters, selfItems } from "../../data";
import { buildDeck, dueCards } from "../../lib/leitner";
import { chapterStatus, firstScore, useAppState } from "../../lib/store";
import { dateShort, pct, pctLabel, plural } from "../../lib/text";
import { chapterHref, routeHref } from "../../lib/router";
import { Dumbbell, type DumbbellRow } from "../charts/Charts";
import { Meter } from "../quiz/Meter";
import { ButtonLink } from "../ui/Button";
import { SelfAssessment } from "./SelfAssessment";

/** Aucune valeur à montrer : le graphique serait vide. */
const vide = (rows: DumbbellRow[]) => rows.every((r) => r.before == null && r.after == null);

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
      <a href={chapterHref(c.id)}>
        {c.n}. {c.short}
      </a>
    ),
    before: firstScore(s, `${c.id}-pre`),
    after: s.quizzes[`${c.id}-post`]?.done ? s.quizzes[`${c.id}-post`].best : null
  }));
  const selfRows: DumbbellRow[] = selfItems.map((t, i) => ({
    key: String(i),
    plain: t,
    label: t,
    before: s.self.before?.[i] ?? null,
    after: s.self.after?.[i] ?? null
  }));
  const next = chapters.find((c) => chapterStatus(s, c.id) !== "done");
  const pos = firstScore(s, "pos");
  const bilan = s.quizzes.bilan1;

  return (
    <div className="progress">
      <dl className="kpis">
        <div className="lx-carte">
          <dt>Chapitres terminés</dt>
          <dd className="kpi__fig">
            <b>{done}</b> sur {chapters.length}
          </dd>
          <dd>
            <Meter value={done / chapters.length} />
          </dd>
          <dd className="kpi__next">{next ? <a href={chapterHref(next.id)}>Continuer avec le chapitre {next.n}</a> : "Tous les chapitres sont terminés"}</dd>
        </div>
        <div className="lx-carte">
          <dt>Quiz de fin de chapitre</dt>
          <dd className="kpi__fig">
            {mean == null ? (
              "Aucun score"
            ) : (
              <>
                <b>{pctLabel(mean)}</b> en moyenne
              </>
            )}
          </dd>
          <dd>
            <Meter value={mean ?? 0} />
          </dd>
          <dd className="kpi__next">
            {mean == null && next ? <a href={chapterHref(next.id, "verifier")}>Faire le quiz du chapitre {next.n}</a> : `${postScores.length} quiz sur ${chapters.length}`}
          </dd>
        </div>
        <div className="lx-carte">
          <dt>Cartes à revoir aujourd’hui</dt>
          <dd className="kpi__fig">
            <b>{due}</b> sur {deck.length}
          </dd>
          <dd className="kpi__next">
            {due > 0 ? <a href={routeHref("revisions")}>Réviser maintenant</a> : deck.length ? "Rien à revoir aujourd’hui" : <a href={routeHref("revisions")}>Voir les révisions</a>}
          </dd>
        </div>
        <div className="lx-carte">
          <dt>Évaluation finale</dt>
          <dd className="kpi__fig">
            {s.exam.best == null ? (
              "Aucun score"
            ) : (
              <>
                <b>{pct(s.exam.best)}</b> sur 100
              </>
            )}
          </dd>
          <dd>
            <Meter value={s.exam.best ?? 0} />
          </dd>
          <dd className="kpi__next">{s.exam.best == null ? <a href={routeHref("final")}>Découvrir l’évaluation</a> : plural(s.exam.history.length, "passage", "passages")}</dd>
        </div>
      </dl>

      <h2>Quiz de départ et quiz de fin de chapitre</h2>
      {vide(rows) ? (
        <p>
          Aucun score pour l’instant. <a href={chapterHref("ch1", "avant")}>Faire le quiz de départ du chapitre 1</a>
        </p>
      ) : (
        <>
          <p className="small">Pour chaque chapitre : premier score du quiz de départ et meilleur score du quiz de fin de chapitre. L’écart indique le chemin parcouru.</p>
          <Dumbbell rows={rows} beforeName="Avant le cours" afterName="Après le cours" />
        </>
      )}

      <h2>Tests transversaux</h2>
      <ul>
        <li>
          Test de positionnement : <b>{pos == null ? "pas encore fait" : pctLabel(pos)}</b>
        </li>
        <li>
          Bilan des chapitres 1 à 6 : <b>{bilan?.done ? pctLabel(bilan.best) : "pas encore fait"}</b>
        </li>
        <li>
          Évaluation finale :{" "}
          <b>{s.exam.history.length ? s.exam.history.map((h) => `${dateShort(h.at)} : ${pct(h.score)}/100`).join(" ; ") : "pas encore passée"}</b>
        </li>
      </ul>
      {due > 0 && (
        <ButtonLink href={routeHref("revisions")} icon="cards" variant="ghost">
          Réviser {due > 1 ? `les ${due} cartes du jour` : "la carte du jour"}
        </ButtonLink>
      )}

      <h2>Sentiment de compétence</h2>
      {vide(selfRows) ? (
        <p>
          Aucune réponse enregistrée. <a href={routeHref("positionnement")}>Faire l’auto-évaluation de début</a>
        </p>
      ) : (
        <>
          <p className="small">Échelle de 1 (pas du tout capable) à 5 (tout à fait capable), au début et à la fin du module.</p>
          <Dumbbell rows={selfRows} beforeName="Début" afterName="Fin" min={1} max={5} unit="" />
        </>
      )}
      <h3>Auto-évaluation de fin de module</h3>
      <SelfAssessment which="after" />
    </div>
  );
}
