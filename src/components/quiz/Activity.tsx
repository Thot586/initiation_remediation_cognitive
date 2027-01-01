import { useMemo, useState } from "react";
import type { Answer } from "../../types";
import { getQuestion, initialOrder, isAnswered, optionOrder, scoreAnswer, seeded } from "../../lib/quiz";
import { Button, ButtonRow } from "../ui/Button";
import { Feedback } from "./Feedback";
import { QuestionView } from "./QuestionView";

/** Activité d'entraînement : une question, sans note, à refaire autant que voulu. */
export function Activity({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0);
  return <ActivityRun key={attempt} id={id} attempt={attempt} onRetry={() => setAttempt((a) => a + 1)} />;
}

function ActivityRun({ id, attempt, onRetry }: { id: string; attempt: number; onRetry: () => void }) {
  const q = getQuestion(id);
  const order = useMemo(() => {
    const rand = seeded(`${id}:${attempt}`);
    return q ? (q.type === "order" ? initialOrder(q.items.length, rand) : optionOrder(q, rand)) : [];
  }, [q, id, attempt]);
  const [answer, setAnswer] = useState<Answer>(null);
  const [score, setScore] = useState<number | null>(null);
  const [warn, setWarn] = useState(false);
  if (!q) return <p>Activité introuvable : {id}.</p>;
  const check = () => {
    const a = q.type === "order" && answer == null ? order : answer;
    if (!isAnswered(q, a)) {
      setWarn(true);
      return;
    }
    if (answer == null) setAnswer(a);
    setScore(scoreAnswer(q, a));
  };
  return (
    <div className="qcard qcard--activity">
      <QuestionView q={q} value={answer} onChange={(a) => (setAnswer(a), setWarn(false))} locked={score != null} order={order} />
      <div role="status">
        {warn && <p className="warn">Une réponse est nécessaire.</p>}
        {score != null && <Feedback q={q} score={score} />}
      </div>
      <ButtonRow className="qactions">
        {score == null ? (
          <Button variant="ghost" icon="check" onClick={check}>
            Vérifier
          </Button>
        ) : (
          <Button variant="ghost" icon="refresh" onClick={onRetry}>
            Recommencer
          </Button>
        )}
      </ButtonRow>
    </div>
  );
}
