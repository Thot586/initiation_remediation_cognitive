import type { ReactNode } from "react";
import { refs } from "../../data";
import { expectedAnswer, feedbackKind, getQuestion, questionLink, type FeedbackKind } from "../../lib/quiz";
import { cx } from "../../lib/text";
import type { Question } from "../../types";
import { refLinks } from "../content/annotations";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";

export type Confidence = "sure" | "mid" | "guess";

const VERDICTS: Record<FeedbackKind, string> = { ok: "Juste.", part: "Presque.", ko: "Erreur." };

/** Encart de retour : une teinte, doublée d'un mot et d'un signe. */
export function Verdict({ kind, detail, children }: { kind: FeedbackKind; detail?: string; children: ReactNode }) {
  return (
    <div className={cx("feedback lx-creux", kind === "ko" && "lx-creux--garde")} data-kind={kind}>
      <p className="feedback__t">
        <Icon name={kind === "ok" ? "check" : kind === "part" ? "alert" : "cross"} />
        <span>
          {VERDICTS[kind]}
          {detail && ` ${detail}`}
        </span>
      </p>
      {children}
    </div>
  );
}

/** Retour immédiat : verdict, explication, réponse attendue, lien vers le cours et sources. */
export function Feedback({ q, score, confidence, pre }: { q: Question; score: number; confidence?: Confidence | null; pre?: boolean }) {
  const kind = feedbackKind(score);
  let calibration = "";
  if (confidence === "sure" && kind !== "ok")
    calibration = "Vous étiez sûr·e de vous : c’est une idée à corriger en priorité. Ce type d’erreur, une fois corrigé, est souvent très bien retenu.";
  else if (confidence === "guess" && kind === "ok") calibration = "Bonne réponse trouvée en devinant : relisez l’explication pour la consolider.";
  else if (confidence === "sure" && kind === "ok") calibration = "Certitude justifiée.";
  const showExpected = kind !== "ok" && q.type !== "match";
  const link = questionLink(q);
  const sources = (q.ref ?? []).filter((id) => refs[id]);
  return (
    <Verdict kind={kind}>
      <p>
        <Rich html={q.explain} />
      </p>
      {showExpected && (
        <p>
          <b>{q.type === "order" ? "Ordre attendu" : "Réponse attendue"} :</b> <Rich html={expectedAnswer(q)} />
        </p>
      )}
      {(link || sources.length > 0) && (
        <p className="feedback__more">
          {link && <a href={link}>Revoir la notion dans le cours</a>}
          {sources.length > 0 && (
            <span>
              Pour approfondir :{" "}
              {sources.map((id, i) => {
                const href = refLinks(refs[id])[0]?.href;
                return (
                  <span key={id}>
                    {i > 0 && ", "}
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {refs[id].short}
                      </a>
                    ) : (
                      refs[id].short
                    )}
                  </span>
                );
              })}
            </span>
          )}
        </p>
      )}
      {calibration && <p>{calibration}</p>}
      {pre && score < 1 && <p>Pas d’inquiétude : se tromper avant le cours aide à mieux retenir ensuite. La notion est expliquée dans la partie Cours.</p>}
    </Verdict>
  );
}

/** Une ligne de corrigé : la question, l'explication et la réponse attendue. */
export function Correction({ id, n, points, link }: { id: string; n?: number; points?: string; link?: boolean }) {
  const q = getQuestion(id);
  if (!q) return null;
  const to = link ? questionLink(q) : undefined;
  return (
    <div className="review-item">
      <p className="review-item__q">
        {n != null && `${n}. `}
        <Rich html={q.q} />
        {points && <span className="small"> ({points})</span>}
      </p>
      <p>
        <Rich html={q.explain} />
      </p>
      <p className="small">
        <b>Réponse attendue :</b> <Rich html={expectedAnswer(q)} />
        {to && (
          <>
            {" "}
            <a href={to}>Revoir</a>
          </>
        )}
      </p>
    </div>
  );
}
