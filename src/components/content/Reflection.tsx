import { useId, type ChangeEvent, type ReactNode } from "react";
import { saveNote, useAppState } from "../../lib/store";

/** Question de réflexion : la réponse s'écrit dans la page et reste dans ce navigateur. */
export function Reflection({
  title,
  prompt,
  noteId,
  answer,
  answerLabel = "Voir une proposition de réponse",
  children
}: {
  title?: ReactNode;
  prompt: ReactNode;
  noteId?: string;
  answer?: ReactNode;
  answerLabel?: string;
  children?: ReactNode;
}) {
  const id = useId();
  const key = noteId ?? id;
  const note = useAppState((s) => s.notes[key] ?? "");
  return (
    <div className="reflect">
      {title && <p className="reflect__t">{title}</p>}
      <label htmlFor={id} className="reflect__prompt">
        {prompt}
      </label>
      <textarea
        id={id}
        className="lx-champ"
        rows={4}
        value={note}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => saveNote(key, e.target.value)}
        placeholder="Vos idées…"
      />
      {children}
      {answer && (
        <details className="more">
          <summary className="lx-touche lx-touche--petite">{answerLabel}</summary>
          <div className="reflect__answer">{answer}</div>
        </details>
      )}
    </div>
  );
}
