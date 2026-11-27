import { refs } from "../../data";
import { expectedAnswer, feedbackKind, questionLink } from "../../lib/quiz";
import type { Question } from "../../types";
import { mainLink } from "../content/annotations";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";

export type Confidence = "sure" | "mid" | "guess";

const TITLES = { ok: "Exact.", part: "Réponse partiellement juste.", ko: "Pas tout à fait." } as const;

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
    <div className="feedback" data-kind={kind} role="status">
      <p className="feedback__t">
        <Icon name={kind === "ok" ? "check" : kind === "part" ? "alert" : "cross"} />
        {TITLES[kind]}
      </p>
      <div className="feedback__x">
        <Rich html={q.explain} />
      </div>
      {showExpected && (
        <p className="feedback__expected">
          <b>{q.type === "order" ? "Ordre attendu" : "Réponse attendue"} :</b> <Rich html={expectedAnswer(q)} />
        </p>
      )}
      {(link || sources.length > 0) && (
        <p className="feedback__more">
          {link && <a href={link}>Revoir la notion dans le cours</a>}
          {sources.length > 0 && (
            <span>
              Pour approfondir :{" "}
              {sources.map((id, i) => (
                <span key={id}>
                  {i > 0 && ", "}
                  <a href={mainLink(refs[id])} target="_blank" rel="noopener noreferrer">
                    {refs[id].short}
                  </a>
                </span>
              ))}
            </span>
          )}
        </p>
      )}
      {calibration && <p className="feedback__cal">{calibration}</p>}
      {pre && score < 1 && <p className="feedback__cal">Pas d’inquiétude : se tromper avant le cours aide à mieux retenir ensuite. La notion est expliquée dans l’onglet Cours.</p>}
    </div>
  );
}
