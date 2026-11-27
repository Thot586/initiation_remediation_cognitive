import { useEffect, useMemo, useRef, useState } from "react";
import type { Answer } from "../../types";
import { expectedAnswer, getQuestion, initialOrder, isAnswered, optionOrder, quizzes, scoreAnswer, shuffle } from "../../lib/quiz";
import { addMissedCard, firstScore, recordQuiz, unlockChapterCards, useAppState } from "../../lib/store";
import { pctLabel } from "../../lib/text";
import { BeforeAfter } from "../charts/Charts";
import { Accordion } from "../content/blocks";
import { Button, ButtonLink, ButtonRow } from "../ui/Button";
import { Rich } from "../ui/Rich";
import { useToast } from "../ui/Toast";
import { Feedback, type Confidence } from "./Feedback";
import { QuestionView } from "./QuestionView";
import { routeHref } from "../../lib/router";

interface Result {
  id: string;
  score: number;
  conf: Confidence | null;
}

const CONFIDENCE: [Confidence, string][] = [
  ["sure", "Sûr·e"],
  ["mid", "Plutôt sûr·e"],
  ["guess", "Je devine"]
];

/** Quiz formatif (avant ou après le cours) : une question à la fois, retour immédiat, score et gain. */
export function QuizBlock({ id, title }: { id: string; title?: string }) {
  const bank = quizzes[id];
  const record = useAppState((s) => s.quizzes[id]);
  const [run, setRun] = useState<{ ids: string[]; attempt: number } | null>(null);
  if (!bank) return <p>Quiz introuvable : {id}.</p>;
  const heading = title ?? bank.title;
  if (!run)
    return (
      <section className="quiz" aria-label={heading}>
        <header className="quiz__head">
          <h3 className="quiz__title">{heading}</h3>
          <span className="quiz__count">{bank.items.length} questions</span>
        </header>
        <p>{bank.intro}</p>
        {record?.done && (
          <p className="small">
            Dernier score : {pctLabel(record.last)}, meilleur : {pctLabel(record.best)}.
          </p>
        )}
        <ButtonRow>
          <Button icon="play" onClick={() => setRun({ ids: shuffle(bank.items), attempt: Date.now() })}>
            {record?.done ? "Refaire le quiz" : "Commencer"}
          </Button>
        </ButtonRow>
      </section>
    );
  return <QuizRun key={run.attempt} quizId={id} ids={run.ids} heading={heading} onRestart={() => setRun({ ids: shuffle(bank.items), attempt: Date.now() })} />;
}

function QuizRun({ quizId, ids, heading, onRestart }: { quizId: string; ids: string[]; heading: string; onRestart: () => void }) {
  const bank = quizzes[quizId];
  const pre = bank.mode === "pre";
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [conf, setConf] = useState<Confidence | null>(null);
  const [checked, setChecked] = useState(false);
  const [warn, setWarn] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const box = useRef<HTMLElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const done = i >= ids.length;
  const q = done ? undefined : getQuestion(ids[i]);
  const order = useMemo(() => (q ? (q.type === "order" ? initialOrder(q.items.length) : optionOrder(q)) : []), [q]);

  useEffect(() => {
    if (checked) nextBtn.current?.focus();
  }, [checked]);
  useEffect(() => {
    if (i > 0 && !done) card.current?.focus();
  }, [i, done]);

  if (done) return <QuizResult quizId={quizId} results={results} heading={heading} onRestart={onRestart} />;
  if (!q) return null;

  const validate = (skip: boolean) => {
    if (!skip && !isAnswered(q, answer) && q.type !== "order") {
      setWarn(true);
      return;
    }
    const a = skip ? null : q.type === "order" && answer == null ? order : answer;
    const score = scoreAnswer(q, a);
    if (q.type === "order" && answer == null) setAnswer(order);
    setResults((r) => [...r, { id: q.id, score, conf }]);
    if (score < 1) addMissedCard(q.id);
    setWarn(false);
    setChecked(true);
  };
  const next = () => {
    setI(i + 1);
    setAnswer(null);
    setConf(null);
    setChecked(false);
    box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const score = checked ? results[results.length - 1]?.score ?? 0 : 0;

  return (
    <section className="quiz" ref={box} aria-label={heading}>
      <header className="quiz__head">
        <h3 className="quiz__title">{heading}</h3>
        <span className="quiz__count" aria-live="polite">
          Question {i + 1} sur {ids.length}
        </span>
      </header>
      <div className="quiz__dots" aria-hidden="true">
        {ids.map((qid, k) => (
          <span key={qid} data-state={k < results.length ? (results[k].score >= 1 ? "ok" : results[k].score > 0 ? "part" : "ko") : k === i ? "current" : "todo"} />
        ))}
      </div>
      <div className="qcard" ref={card} tabIndex={-1}>
        <QuestionView q={q} value={answer} onChange={(a) => (setAnswer(a), setWarn(false))} locked={checked} order={order} />
        {!checked && (
          <div className="conf" role="group" aria-label="Votre certitude">
            <span>Votre certitude :</span>
            {CONFIDENCE.map(([k, l]) => (
              <button key={k} type="button" className="chip chip--small" aria-pressed={conf === k} onClick={() => setConf(conf === k ? null : k)}>
                {l}
              </button>
            ))}
          </div>
        )}
        {warn && (
          <p className="small warn" role="status">
            Choisissez une réponse avant de valider{pre ? " (ou « Je ne sais pas »)" : ""}.
          </p>
        )}
        {checked && <Feedback q={q} score={score} confidence={conf} pre={pre} />}
        <ButtonRow className="qactions">
          {checked ? (
            <Button ref={nextBtn} iconAfter="chevronRight" onClick={next}>
              {i + 1 < ids.length ? "Question suivante" : "Voir mon résultat"}
            </Button>
          ) : (
            <>
              <Button icon="check" onClick={() => validate(false)}>
                Valider ma réponse
              </Button>
              {pre && (
                <Button variant="ghost" onClick={() => validate(true)}>
                  Je ne sais pas
                </Button>
              )}
            </>
          )}
        </ButtonRow>
      </div>
    </section>
  );
}

function QuizResult({ quizId, results, heading, onRestart }: { quizId: string; results: Result[]; heading: string; onRestart: () => void }) {
  const bank = quizzes[quizId];
  const pre = bank.mode === "pre";
  const toast = useToast();
  const total = results.length;
  const score = results.reduce((a, r) => a + r.score, 0) / Math.max(1, total);
  const preRef = useAppState((s) => (bank.pre ? firstScore(s, bank.pre) : null));
  const saved = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    recordQuiz(quizId, score, total);
    if (!pre && bank.ch) {
      const added = unlockChapterCards(bank.ch);
      if (added) toast(`${added} cartes ajoutées à vos révisions.`);
    }
    ref.current?.focus();
  }, [quizId, score, total, pre, bank.ch, toast]);

  let gain: { before: number; after: number; n: number } | null = null;
  if (!pre && bank.pre && preRef != null) {
    const preIds = quizzes[bank.pre].items;
    const same = results.filter((r) => preIds.includes(r.id));
    if (same.length) gain = { before: preRef, after: same.reduce((a, r) => a + r.score, 0) / same.length, n: same.length };
  }
  const errors = results.filter((r) => r.score < 1);
  const sureWrong = results.filter((r) => r.conf === "sure" && r.score < 1).length;
  const guessed = results.filter((r) => r.conf === "guess" && r.score >= 1).length;
  const msg = pre
    ? "Ce score sert de point de départ : il sera comparé à celui du quiz de fin de chapitre."
    : score >= 0.8
      ? "Très bonne maîtrise. Les notions de ce chapitre rejoignent vos révisions espacées pour les consolider dans quelques jours."
      : score >= 0.6
        ? "Bonne base. Relisez les explications des questions manquées : elles ont été ajoutées à vos révisions."
        : "Ce chapitre mérite une seconde lecture. Les notions manquées sont dans vos révisions ; refaites le quiz dans un jour ou deux plutôt que tout de suite.";
  const next = bank.next ?? routeHref(pre && bank.ch ? `${bank.ch}-cours` : "revisions");
  const nextLabel = bank.nextLabel ?? (pre ? "Passer au cours" : "Ouvrir mes révisions");

  return (
    <section className="quiz" aria-label={heading}>
      <header className="quiz__head">
        <h3 className="quiz__title">{heading}</h3>
        <span className="quiz__count">Terminé</span>
      </header>
      <div className="result" ref={ref} tabIndex={-1}>
        <p className="result__score">
          <b>{pctLabel(score)}</b>
          <span>
            {results.filter((r) => r.score >= 1).length} réponse(s) entièrement juste(s) sur {total}
          </span>
        </p>
        {gain && (
          <>
            <p className="small">Sur les {gain.n} questions déjà posées avant le cours :</p>
            <BeforeAfter before={gain.before} after={gain.after} />
          </>
        )}
        <p>{msg}</p>
        {sureWrong > 0 && <p className="small">Certitude : {sureWrong} erreur(s) commise(s) en étant sûr·e de vous. Ce sont les idées reçues à surveiller.</p>}
        {guessed > 0 && <p className="small">{guessed} bonne(s) réponse(s) trouvée(s) en devinant.</p>}
        {errors.length > 0 && (
          <Accordion title={`Revoir les ${errors.length} question(s) à retravailler`}>
            {errors.map((r) => {
              const q = getQuestion(r.id);
              if (!q) return null;
              return (
                <div key={r.id} className="review-item">
                  <p className="review-item__q">
                    <Rich html={q.q} />
                  </p>
                  <p>
                    <Rich html={q.explain} />
                  </p>
                  <p className="small">
                    <b>Réponse attendue :</b> <Rich html={expectedAnswer(q)} />
                  </p>
                </div>
              );
            })}
          </Accordion>
        )}
        <ButtonRow>
          <Button variant="ghost" icon="refresh" onClick={onRestart}>
            Recommencer (ordre mélangé)
          </Button>
          <ButtonLink href={next} iconAfter="chevronRight">
            {nextLabel}
          </ButtonLink>
        </ButtonRow>
      </div>
    </section>
  );
}
