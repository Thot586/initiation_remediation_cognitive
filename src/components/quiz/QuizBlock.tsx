import { useEffect, useMemo, useRef, useState } from "react";
import type { Answer } from "../../types";
import { chapterLabel, getQuestion, initialOrder, isAnswered, optionOrder, quizzes, scoreAnswer, shuffle } from "../../lib/quiz";
import { addMissedCard, firstScore, recordQuiz, unlockChapterCards, useAppState } from "../../lib/store";
import { pctLabel, plural } from "../../lib/text";
import { chapterHref, routeHref } from "../../lib/router";
import { chapters } from "../../data";
import { BeforeAfter } from "../charts/Charts";
import { Accordion } from "../content/blocks";
import { Button, ButtonLink, ButtonRow } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { Correction, Feedback, type Confidence } from "./Feedback";
import { Meter } from "./Meter";
import { QuestionView } from "./QuestionView";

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
  const start = () => setRun({ ids: shuffle(bank.items), attempt: Date.now() });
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
          <Button icon="play" onClick={start}>
            {record?.done ? "Refaire le quiz" : "Commencer le quiz"}
          </Button>
        </ButtonRow>
      </section>
    );
  return <QuizRun key={run.attempt} quizId={id} ids={run.ids} heading={heading} onRestart={start} />;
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
  const card = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const done = i >= ids.length;
  const q = done ? undefined : getQuestion(ids[i]);
  const order = useMemo(() => (q ? (q.type === "order" ? initialOrder(q.items.length) : optionOrder(q)) : []), [q]);

  // Chaque question arrive en haut de l'écran : elle se lit et se répond sans défiler.
  useEffect(() => {
    if (done) return;
    box.current?.scrollIntoView({ block: "start" });
    card.current?.focus({ preventScroll: true });
  }, [i, done]);
  useEffect(() => {
    if (!checked) return;
    nextBtn.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView({ block: "nearest" });
  }, [checked]);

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
  };
  const score = checked ? results[results.length - 1]?.score ?? 0 : 0;

  return (
    <section className="quiz" ref={box} aria-label={heading}>
      <header className="quiz__head">
        <h3 className="quiz__title">{heading}</h3>
        <span className="quiz__count">
          Question {i + 1} sur {ids.length}
        </span>
        <Meter value={results.length / ids.length} />
      </header>
      <div className="qcard" ref={card} tabIndex={-1} role="group" aria-label={`Question ${i + 1} sur ${ids.length}`}>
        <QuestionView key={q.id} q={q} value={answer} onChange={(a) => (setAnswer(a), setWarn(false))} locked={checked} order={order} />
        {!checked && (
          <div className="conf" role="group" aria-label="Votre certitude">
            <span aria-hidden="true">Votre certitude :</span>
            {CONFIDENCE.map(([k, l]) => (
              <button key={k} type="button" className="chip lx-touche lx-touche--petite" aria-pressed={conf === k} onClick={() => setConf(conf === k ? null : k)}>
                {l}
              </button>
            ))}
          </div>
        )}
        <div role="status" ref={feedback}>
          {warn && <p className="warn">Choisissez une réponse avant de valider{pre ? " (ou « Je ne sais pas »)" : ""}.</p>}
          {checked && <Feedback q={q} score={score} confidence={conf} avantCours={pre ? (bank.ch ? "plus bas dans cette page" : "dans le cours") : undefined} />}
        </div>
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
  const right = results.filter((r) => r.score >= 1).length;
  const errors = results.filter((r) => r.score < 1);
  const sureWrong = errors.filter((r) => r.conf === "sure").length;
  const guessed = results.filter((r) => r.conf === "guess" && r.score >= 1).length;
  // Un bilan mêle plusieurs chapitres : son message nomme ceux des questions manquées.
  const toReread = !pre && !bank.ch ? chapters.filter((c) => errors.some((r) => getQuestion(r.id)?.ch === c.id)) : [];
  const msg = pre
    ? `Ce score sert de point de départ : il sera comparé à celui ${bank.ch ? "du quiz de fin de chapitre" : "de l’évaluation finale"}.`
    : !bank.ch
      ? toReread.length
        ? `${toReread.length > 1 ? "Ces chapitres méritent" : "Ce chapitre mérite"} une seconde lecture. Les notions manquées sont dans vos révisions.`
        : "Très bonne maîtrise de ces chapitres."
      : score >= 0.8
      ? "Très bonne maîtrise. Les notions de ce chapitre rejoignent vos révisions espacées pour les consolider dans quelques jours."
      : score >= 0.6
        ? "Bonne base. Relisez les explications des questions manquées : elles ont été ajoutées à vos révisions."
        : "Ce chapitre mérite une seconde lecture. Les notions manquées sont dans vos révisions ; refaites le quiz dans un jour ou deux plutôt que tout de suite.";
  const next = bank.next ?? (pre && bank.ch ? chapterHref(bank.ch, "cours") : routeHref("revisions"));
  const nextLabel = bank.nextLabel ?? (pre ? "Lire le chapitre" : "Ouvrir mes révisions");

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
            {plural(right, "réponse entièrement juste", "réponses entièrement justes")} sur {total}
          </span>
        </p>
        {gain && (
          <>
            <p className="small">Sur les {gain.n} questions déjà posées avant le cours :</p>
            <BeforeAfter before={gain.before} after={gain.after} />
          </>
        )}
        <p>{msg}</p>
        {toReread.length > 0 && (
          <ul className="result__chapitres">
            {toReread.map((c) => (
              <li key={c.id}>
                <a href={chapterHref(c.id, "cours")}>{chapterLabel(c.id)}</a>
              </li>
            ))}
          </ul>
        )}
        {sureWrong > 0 && <p className="small">Certitude : {plural(sureWrong, "erreur commise", "erreurs commises")} en étant sûr·e de vous. Ce sont les idées reçues à surveiller.</p>}
        {guessed > 0 && <p className="small">{plural(guessed, "bonne réponse trouvée", "bonnes réponses trouvées")} en devinant.</p>}
        {errors.length > 0 && (
          <Accordion title={errors.length > 1 ? `Revoir mes ${errors.length} erreurs` : "Revoir mon erreur"}>
            {errors.map((r) => (
              <Correction key={r.id} id={r.id} />
            ))}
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
