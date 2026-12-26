import { useId, useState } from "react";
import { selfItems } from "../../data";
import { saveSelf, useAppState } from "../../lib/store";
import { Choix } from "../quiz/Choix";
import { Button, ButtonRow } from "../ui/Button";

const LEVELS = ["Pas du tout", "Un peu", "Moyennement", "Plutôt", "Tout à fait"];

/** Sentiment de compétence (échelle de 1 à 5), rempli au début puis à la fin du module. */
export function SelfAssessment({ which }: { which: "before" | "after" | string }) {
  const key = which === "after" ? "after" : "before";
  const saved = useAppState((s) => s.self[key]);
  const [edits, setEdits] = useState<Record<string, number>>({});
  const [status, setStatus] = useState("");
  const name = useId();
  // Les réponses enregistrées arrivent après l'affichage de la page : les choix faits ici passent devant.
  const values: Record<string, number> = { ...saved, ...edits };
  const filled = Object.keys(values).length;
  return (
    <div className="self">
      <p className="small">1 = pas du tout capable, 5 = tout à fait capable.</p>
      {selfItems.map((t, i) => (
        <fieldset key={i} className="self__row">
          <legend>{t}</legend>
          <div className="echelle">
            {LEVELS.map((level, k) => (
              <Choix
                key={level}
                className="likert__opt"
                name={`${name}-${i}`}
                checked={values[i] === k + 1}
                onChange={() => {
                  setEdits({ ...edits, [i]: k + 1 });
                  setStatus("");
                }}
              >
                {k + 1}
                <span className="visually-hidden"> : {level}</span>
              </Choix>
            ))}
          </div>
        </fieldset>
      ))}
      <ButtonRow>
        <Button
          variant="ghost"
          icon="check"
          disabled={!filled}
          onClick={() => {
            saveSelf(key, values);
            setStatus(filled < selfItems.length ? "Enregistré (certaines affirmations restent sans réponse)." : "Enregistré.");
          }}
        >
          Enregistrer
        </Button>
        <span className="small" role="status">
          {status}
        </span>
      </ButtonRow>
    </div>
  );
}
