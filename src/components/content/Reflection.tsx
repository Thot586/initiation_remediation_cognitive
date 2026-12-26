import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import { saveNote, useAppState } from "../../lib/store";
import { Button } from "../ui/Button";

/** Question de réflexion : la réponse s'écrit dans la page et reste dans ce navigateur. */
export function Reflection({
  title,
  prompt,
  noteId,
  answer,
  answerLabel = "Voir une proposition de réponse",
  children
}: {
  title?: string;
  prompt: ReactNode;
  noteId?: string;
  answer?: ReactNode;
  answerLabel?: string;
  children?: ReactNode;
}) {
  const id = useId();
  const key = noteId ?? id;
  const note = useAppState((s) => s.notes[key] ?? "");
  const [shown, setShown] = useState(false);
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
        <>
          <Button variant="quiet" className="needs-js" aria-expanded={shown} onClick={() => setShown(!shown)}>
            {shown ? "Masquer la proposition" : answerLabel}
          </Button>
          {shown && <div className="reflect__answer">{answer}</div>}
        </>
      )}
    </div>
  );
}
