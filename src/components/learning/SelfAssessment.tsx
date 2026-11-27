import { useId, useState } from "react";
import { selfItems } from "../../data";
import { saveSelf, useAppState } from "../../lib/store";
import { Button, ButtonRow } from "../ui/Button";

const LEVELS = ["Pas du tout", "Un peu", "Moyennement", "Plutôt", "Tout à fait"];

/** Sentiment de compétence (échelle de 1 à 5), rempli au début puis à la fin du module. */
export function SelfAssessment({ which }: { which: "before" | "after" | string }) {
  const key = which === "after" ? "after" : "before";
  const saved = useAppState((s) => s.self[key]);
  const [values, setValues] = useState<Record<string, number>>(() => ({ ...(saved ?? {}) }));
  const [status, setStatus] = useState("");
  const name = useId();
  const filled = Object.keys(values).length;
  return (
    <div className="self">
      <p className="small self__scale">1 = pas du tout capable, 5 = tout à fait capable.</p>
      {selfItems.map((t, i) => (
        <fieldset key={i} className="self__row">
          <legend className="self__item">{t}</legend>
          <span className="likert">
            {[1, 2, 3, 4, 5].map((v) => (
              <label key={v} className="likert__opt" title={LEVELS[v - 1]}>
                <input
                  type="radio"
                  name={`${name}-${i}`}
                  checked={values[i] === v}
                  onChange={() => {
                    setValues({ ...values, [i]: v });
                    setStatus("");
                  }}
                />
                <span>
                  {v}
                  <span className="visually-hidden"> : {LEVELS[v - 1]}</span>
                </span>
              </label>
            ))}
          </span>
        </fieldset>
      ))}
      <ButtonRow>
        <Button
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
