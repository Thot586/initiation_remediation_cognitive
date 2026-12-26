import { useEffect, useMemo, useRef, useState } from "react";
import type { Answer } from "../../types";
import { useNow } from "../../lib/hooks";
import { chapterLabel, getQuestion, initialOrder, optionOrder, quizzes, scoreAnswer, shuffle } from "../../lib/quiz";
import { addMissedCard, firstScore, recordExam, useAppState } from "../../lib/store";
import { cx, dateShort, pct, pctLabel, plural } from "../../lib/text";
import { BeforeAfter, ThresholdBars } from "../charts/Charts";
import { Accordion, Callout } from "../content/blocks";
import { Button, ButtonLink, ButtonRow } from "../ui/Button";
import { useCopy } from "../ui/Copy";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";
import { Choix } from "./Choix";
import { Correction } from "./Feedback";
import { Meter } from "./Meter";
import { QuestionView } from "./QuestionView";
import { routeHref } from "../../lib/router";

const LIMIT = 60 * 60 * 1000;
const PASS = 0.7;

interface ExamRun {
  ids: string[];
  orders: number[][];
  answers: Record<number, Answer>;
  flags: Record<number, boolean>;
  cur: number;
  start: number;
  timed: boolean;
}
interface ExamOutcome {
  score: number;
  rows: { id: string; score: number; weight: number }[];
  per: [string, number][];
}

/** Évaluation finale notée sur 100 : barème, navigation libre, minuteur facultatif. */
export function ExamHost() {
  const best = useAppState((s) => s.exam.best);
  const [timed, setTimed] = useState(false);
  const [run, setRun] = useState<ExamRun | null>(null);
  const [outcome, setOutcome] = useState<ExamOutcome | null>(null);

  const start = (withTimer: boolean) => {
    const ids = shuffle(quizzes.final.items);
    const orders = ids.map((id) => {
      const q = getQuestion(id)!;
      return q.type === "order" ? initialOrder(q.items.length) : optionOrder(q);
    });
    setOutcome(null);
    setRun({ ids, orders, answers: {}, flags: {}, cur: 0, start: Date.now(), timed: withTimer });
    window.scrollTo({ top: 0 });
  };

  const finish = (r: ExamRun) => {
    let pts = 0;
    let max = 0;
    const per: Record<string, { p: number; m: number }> = {};
    const rows = r.ids.map((id, i) => {
      const q = getQuestion(id)!;
      const weight = q.pts ?? 1;
      const score = scoreAnswer(q, r.answers[i] ?? null);
      pts += score * weight;
      max += weight;
      const k = chapterLabel(q.ch);
      per[k] = per[k] ?? { p: 0, m: 0 };
      per[k].p += score * weight;
      per[k].m += weight;
      if (score < 1) addMissedCard(id);
      return { id, score, weight };
    });
    const posIds = quizzes.pos.items;
    const posRows = rows.filter((x) => posIds.includes(x.id));
    const posPart = posRows.length ? posRows.reduce((a, x) => a + x.score, 0) / posRows.length : null;
    const score = pts / max;
    recordExam(score, posPart);
    setOutcome({
      score,
      rows,
      per: Object.entries(per)
        .sort((a, b) => a[0].localeCompare(b[0], "fr", { numeric: true }))
        .map(([k, v]) => [k, v.p / v.m])
    });
    setRun(null);
    window.scrollTo({ top: 0 });
  };

  if (run) return <ExamRunner run={run} setRun={setRun} onFinish={finish} />;
  if (outcome) return <ExamResult outcome={outcome} onAgain={() => start(timed)} />;
  return (
    <div className="exam-intro">
      {best != null && (
        <p>
          Meilleur score à ce jour : <b>{pct(best)} / 100</b>.
        </p>
      )}
      <Choix type="checkbox"  checked={timed} onChange={() => setTimed(!timed)}>
        Activer un minuteur de 60 minutes
      </Choix>
      <ButtonRow>
        <Button icon="play" onClick={() => start(timed)}>
          Commencer l’évaluation
        </Button>
      </ButtonRow>
    </div>
  );
}

function ExamRunner({ run, setRun, onFinish }: { run: ExamRun; setRun: (r: ExamRun) => void; onFinish: (r: ExamRun) => void }) {
  const [confirm, setConfirm] = useState(false);
  const now = useNow(run.timed);
  const left = run.timed ? LIMIT - (now - run.start) : null;
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const jump = useRef<HTMLDetailsElement>(null);
  const q = getQuestion(run.ids[run.cur])!;
  const answered = Object.values(run.answers).filter((a) => a != null).length;
  const missing = run.ids.length - answered;

  useEffect(() => {
    if (left != null && left <= 0) onFinish(run);
  }, [left, run, onFinish]);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "start" });
    card.current?.focus({ preventScroll: true });
  }, [run.cur]);

  const go = (cur: number) => {
    setRun({ ...run, cur: Math.max(0, Math.min(run.ids.length - 1, cur)) });
    if (jump.current) jump.current.open = false;
  };
  const setAnswer = (a: Answer) => setRun({ ...run, answers: { ...run.answers, [run.cur]: a } });
  const flagged = !!run.flags[run.cur];
  const minutes = left != null ? Math.max(0, Math.floor(left / 60000)) : 0;
  const seconds = left != null ? Math.max(0, Math.floor((left % 60000) / 1000)) : 0;

  const last = run.cur === run.ids.length - 1;

  return (
    <div className="exam" ref={box}>
      <div className="exam__bar">
        <span>
          {answered} / {run.ids.length} réponses
        </span>
        {left != null && (
          <span className={cx("exam__timer", left < 5 * 60000 && "is-late")} role="timer" aria-live="off">
            <Icon name="clock" />
            {minutes} min {String(seconds).padStart(2, "0")} s
          </span>
        )}
        <Meter value={answered / run.ids.length} />
      </div>
      <details className="exam__jump" ref={jump}>
        <summary className="lx-touche lx-touche--petite">
          Aller à une question
        </summary>
        <nav className="exam__nav lx-plateau" aria-label="Aller à une question">
          {run.ids.map((id, i) => (
            <button
              key={id}
              type="button"
              className="exam__cell lx-onglet"
              data-answered={run.answers[i] != null ? "true" : "false"}
              data-flag={run.flags[i] ? "true" : "false"}
              aria-current={i === run.cur ? "step" : undefined}
              aria-label={`Question ${i + 1}${run.answers[i] != null ? ", répondue" : ""}${run.flags[i] ? ", marquée" : ""}`}
              onClick={() => go(i)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <p className="small">Fond foncé : question répondue. Point sur le numéro : question marquée.</p>
      </details>
      <div className="qcard" ref={card} tabIndex={-1} role="group" aria-label={`Question ${run.cur + 1} sur ${run.ids.length}`}>
        <p className="qmeta">
          <span>
            Question {run.cur + 1} sur {run.ids.length}
          </span>
          <span>{plural(q.pts ?? 1, "point", "points")}</span>
          <span>{chapterLabel(q.ch)}</span>
        </p>
        <QuestionView key={run.cur} q={q} value={run.answers[run.cur] ?? null} onChange={setAnswer} locked={false} order={run.orders[run.cur]} />
      </div>
      <ButtonRow className="exam__actions">
        <Button variant="ghost" icon="chevronLeft" disabled={run.cur === 0} onClick={() => go(run.cur - 1)}>
          Voir la précédente
        </Button>
        <Button iconAfter="chevronRight" disabled={last} onClick={() => go(run.cur + 1)}>
          Voir la suivante
        </Button>
      </ButtonRow>
      <ButtonRow>
        <Button variant="ghost" icon="flag" onClick={() => setRun({ ...run, flags: { ...run.flags, [run.cur]: !flagged } })}>
          {flagged ? "Retirer la marque" : "Marquer pour y revenir"}
        </Button>
        <Button variant={last ? "primary" : "ghost"} icon="check" onClick={() => setConfirm(true)}>
          Terminer et voir mon score
        </Button>
      </ButtonRow>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Terminer l’évaluation ?">
        <p>{missing ? `${plural(missing, "question sans réponse comptera", "questions sans réponse compteront")} zéro.` : "Toutes les questions ont une réponse."}</p>
        {Object.values(run.flags).some(Boolean) && <p className="small">Des questions sont encore marquées pour y revenir.</p>}
        <ButtonRow>
          <Button onClick={() => (setConfirm(false), onFinish(run))}>Oui, terminer</Button>
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Continuer à répondre
          </Button>
        </ButtonRow>
      </Modal>
    </div>
  );
}

function ExamResult({ outcome, onAgain }: { outcome: ExamOutcome; onAgain: () => void }) {
  const copy = useCopy();
  const posPre = useAppState((s) => firstScore(s, "pos"));
  const posPart = useAppState((s) => s.exam.posPart ?? null);
  const selfAfter = useAppState((s) => s.self.after);
  const ref = useRef<HTMLDivElement>(null);
  const s100 = pct(outcome.score);
  const passed = outcome.score >= PASS;
  const toRework = outcome.rows.filter((r) => r.score < 1).length;
  useEffect(() => ref.current?.focus(), []);
  const bars = useMemo(() => outcome.per.map(([k, v]) => ({ key: k, label: k, value: v })), [outcome]);

  return (
    <div className="result" ref={ref} tabIndex={-1}>
      <p className="result__score">
        <b>{s100} / 100</b>
        <span className={cx("status", passed ? "status--ok" : "status--low")}>
          <Icon name={passed ? "check" : "alert"} />
          {passed ? "Module validé (seuil : 70)" : "Module pas encore validé (seuil : 70)"}
        </span>
      </p>
      {!passed && <p>Révisez les chapitres signalés ci-dessous, puis retentez l’évaluation dans quelques jours.</p>}
      {posPre != null && posPart != null && (
        <>
          <h3>Les {quizzes.pos.items.length} questions du test de positionnement</h3>
          <BeforeAfter before={posPre} after={posPart} beforeLabel="Au départ" afterLabel="Aujourd’hui" />
        </>
      )}
      <h3>Résultats par chapitre</h3>
      <ThresholdBars rows={bars} threshold={PASS} />
      <Accordion title={`Corrigé détaillé (${plural(toRework, "question à revoir", "questions à revoir")})`}>
        {outcome.rows.map((r, i) => (
          <Correction key={r.id} id={r.id} n={i + 1} points={`${Math.round(r.score * r.weight * 10) / 10} / ${r.weight}`} link />
        ))}
      </Accordion>
      <ButtonRow>
        <Button variant="ghost" icon="refresh" onClick={onAgain}>
          Repasser l’évaluation
        </Button>
        <ButtonLink variant="ghost" href={routeHref("progres")}>
          Voir mes progrès
        </ButtonLink>
        <Button
          variant="ghost"
          icon="copy"
          onClick={() =>
            copy(
              [
                `Évaluation finale du ${dateShort(Date.now())}`,
                `Score : ${s100} / 100 (${passed ? "module validé" : "seuil de validation : 70"})`,
                "",
                "Résultats par chapitre :",
                ...outcome.per.map(([k, v]) => `- ${k} : ${pctLabel(v)}`)
              ].join("\n"),
              "Résultats copiés."
            )
          }
        >
          Copier mes résultats
        </Button>
      </ButtonRow>
      {!selfAfter && (
        <Callout tone="ok" title="Dernière étape : votre sentiment de compétence">
          Répondez aux mêmes affirmations qu’au début pour mesurer le chemin parcouru. <a href={routeHref("progres")}>Remplir l’auto-évaluation finale</a>.
        </Callout>
      )}
    </div>
  );
}
