import { useEffect, useRef, useState } from "react";
import { scenarios } from "../../data";
import type { ChoiceQuality } from "../../types";
import { stripTags } from "../../lib/text";
import { Accordion } from "../content/blocks";
import { Button, ButtonRow } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";

const VERDICT: Record<ChoiceQuality, string> = { best: "Choix le plus adapté.", ok: "Choix possible, mais pas le plus adapté.", bad: "Choix à éviter." };
const KIND: Record<ChoiceQuality, string> = { best: "ok", ok: "part", bad: "ko" };

/** Cas clinique à embranchements : chaque choix reçoit un retour, et l'on voit pourquoi les autres options sont moins adaptées. */
export function ScenarioBlock({ id }: { id: string }) {
  const sc = scenarios[id];
  const [node, setNode] = useState(sc?.start ?? "");
  const [picked, setPicked] = useState<number | null>(null);
  const [path, setPath] = useState<{ step: string; choice: string; q: ChoiceQuality }[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const goBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (picked != null) goBtn.current?.focus();
  }, [picked]);
  if (!sc) return <p>Cas introuvable : {id}.</p>;
  const n = sc.nodes[node];
  const restart = () => {
    setNode(sc.start);
    setPicked(null);
    setPath([]);
  };
  const steps = Object.values(sc.nodes).filter((x) => !x.end).length;

  if (!n || n.end)
    return (
      <div className="scn" ref={box}>
        <p className="scn__step">{sc.title} : fin du cas</p>
        <div className="scn__text">{n && <Rich html={n.text} />}</div>
        {path.length > 0 && (
          <div className="scn__log">
            <p>
              <b>Votre parcours</b>
            </p>
            <ol>
              {path.map((p, i) => (
                <li key={i} data-q={p.q}>
                  <span className="scn__log-step">{p.step}</span> {p.choice} <span className="small">({VERDICT[p.q].toLowerCase().replace(".", "")})</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        <ButtonRow>
          <Button variant="ghost" icon="refresh" onClick={restart}>
            Rejouer le cas
          </Button>
        </ButtonRow>
      </div>
    );

  const choices = n.choices ?? [];
  const pick = (i: number) => {
    setPicked(i);
    const c = choices[i];
    setPath((p) => [...p, { step: n.step ?? "", choice: stripTags(c.t), q: c.q }]);
  };
  const go = () => {
    const c = choices[picked!];
    setNode(c.next ?? sc.end);
    setPicked(null);
    box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const c = picked != null ? choices[picked] : null;

  return (
    <div className="scn" ref={box}>
      <p className="scn__step">
        {sc.title} : {n.step}
        <span className="scn__count">
          étape {path.length + (picked != null ? 0 : 1)} sur {steps}
        </span>
      </p>
      <div className="scn__text">
        <Rich html={n.text} />
      </div>
      <div className="scn__choices" role="group" aria-label="Que faites-vous ?">
        {choices.map((ch, i) => (
          <button
            key={i}
            type="button"
            className="scn__choice"
            disabled={picked != null}
            aria-pressed={picked === i}
            data-res={picked != null ? ch.q : undefined}
            onClick={() => pick(i)}
          >
            <Rich html={ch.t} />
            {picked != null && <span className="scn__verdict">{VERDICT[ch.q]}</span>}
          </button>
        ))}
      </div>
      {c && (
        <div className="scn__fb">
          <div className="feedback" data-kind={KIND[c.q]} role="status">
            <p className="feedback__t">
              <Icon name={c.q === "best" ? "check" : c.q === "bad" ? "cross" : "alert"} />
              Votre choix : {VERDICT[c.q].toLowerCase()}
            </p>
            <div className="feedback__x">
              <Rich html={c.fb} />
            </div>
          </div>
          <Accordion title="Pourquoi pas les autres options ?">
            {choices
              .filter((x) => x !== c)
              .map((x, i) => (
                <div key={i} className="review-item">
                  <p className="review-item__q">
                    <Rich html={x.t} />
                  </p>
                  <p>
                    <span className="small">{VERDICT[x.q]}</span> <Rich html={x.fb} />
                  </p>
                </div>
              ))}
          </Accordion>
          <ButtonRow>
            <Button ref={goBtn} iconAfter="chevronRight" onClick={go}>
              {c.next ? "Continuer" : "Terminer"}
            </Button>
          </ButtonRow>
        </div>
      )}
    </div>
  );
}
