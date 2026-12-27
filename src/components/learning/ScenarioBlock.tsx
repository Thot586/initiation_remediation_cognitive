import { useEffect, useRef, useState } from "react";
import { scenarios } from "../../data";
import type { ChoiceQuality } from "../../types";
import { useJs } from "../../lib/hooks";
import { stripTags } from "../../lib/text";
import type { FeedbackKind } from "../../lib/quiz";
import { Accordion } from "../content/blocks";
import { Scene } from "../content/Scene";
import { Verdict } from "../quiz/Feedback";
import { Button, ButtonRow } from "../ui/Button";
import { Rich } from "../ui/Rich";

const VERDICT: Record<ChoiceQuality, string> = { best: "Choix le plus adapté.", ok: "Choix possible, mais pas le plus adapté.", bad: "Choix à éviter." };
const KIND: Record<ChoiceQuality, FeedbackKind> = { best: "ok", ok: "part", bad: "ko" };

/** Cas clinique à embranchements : chaque choix reçoit un retour, et l'on voit pourquoi les autres options sont moins adaptées. */
export function ScenarioBlock({ id }: { id: string }) {
  const sc = scenarios[id];
  const [node, setNode] = useState(sc?.start ?? "");
  const [picked, setPicked] = useState<number | null>(null);
  const [path, setPath] = useState<{ step: string; choice: string; q: ChoiceQuality }[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const goBtn = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const js = useJs();
  useEffect(() => {
    if (picked != null) goBtn.current?.focus({ preventScroll: true });
  }, [picked]);
  // Après « Continuer », la nouvelle étape arrive en haut de l'écran et reçoit le focus.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    box.current?.scrollIntoView({ block: "start" });
    box.current?.focus({ preventScroll: true });
  }, [node]);
  if (!sc) return <p>Cas introuvable : {id}.</p>;
  const n = sc.nodes[node];
  const goTo = (next: string) => {
    moved.current = true;
    setNode(next);
    setPicked(null);
  };
  const restart = () => {
    goTo(sc.start);
    setPath([]);
  };
  const steps = Object.values(sc.nodes).filter((x) => !x.end).length;

  if (!n || n.end)
    return (
      <div className="scn" ref={box} tabIndex={-1}>
        <p className="scn__step">
          <b>{sc.title} : fin du cas</b>
        </p>
        {n && <Rich html={n.text} />}
        {path.length > 0 && (
          <>
            <p>
              <b>Votre parcours</b>
            </p>
            <ol>
              {path.map((p, i) => (
                <li key={i}>
                  <b>{p.step}</b> {p.choice} <span className="small">({VERDICT[p.q].toLowerCase().replace(".", "")})</span>
                </li>
              ))}
            </ol>
          </>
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
  const c = picked != null ? choices[picked] : null;

  return (
    <div className="scn" ref={box} tabIndex={-1}>
      <p className="scn__step">
        <b>
          {sc.title} : {n.step}
        </b>
        <span className="small">
          étape {path.length + (picked != null ? 0 : 1)} sur {steps}
        </span>
      </p>
      {sc.scene && node === sc.start ? (
        <div className="scn__depart">
          <Scene {...sc.scene} />
          <div>
            <Rich html={n.text} />
          </div>
        </div>
      ) : (
        <Rich html={n.text} />
      )}
      <div className="scn__choices" role="group" aria-label="Que faites-vous ?">
        {choices.map((ch, i) => (
          <div key={`${node}-${i}`}>
            {js ? (
              <button
                type="button"
                className="scn__choice lx-touche"
                disabled={picked != null}
                aria-pressed={picked === i}
                data-res={picked != null ? ch.q : undefined}
                onClick={() => pick(i)}
              >
                <Rich html={ch.t} />
                {picked != null && picked !== i && <span className="scn__verdict">{VERDICT[ch.q]}</span>}
              </button>
            ) : (
              <p>
                <Rich html={ch.t} />
              </p>
            )}
            <div role="status">
              {picked === i && (
                <Verdict kind={KIND[ch.q]} detail={VERDICT[ch.q]}>
                  <p>
                    <Rich html={ch.fb} />
                  </p>
                </Verdict>
              )}
            </div>
            {picked === i && (
              <ButtonRow>
                <Button ref={goBtn} iconAfter="chevronRight" onClick={() => goTo(ch.next ?? sc.end)}>
                  {ch.next ? "Continuer" : "Terminer"}
                </Button>
              </ButtonRow>
            )}
          </div>
        ))}
      </div>
      {c && (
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
      )}
    </div>
  );
}
