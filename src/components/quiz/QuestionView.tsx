import { useId, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import type { Answer, MatchQuestion, OrderQuestion, Question } from "../../types";
import { matchChoices, TRUE_FALSE } from "../../lib/quiz";
import { cx, stripTags } from "../../lib/text";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";

export interface QuestionViewProps {
  q: Question;
  value: Answer;
  onChange: (a: Answer) => void;
  /** Après validation : réponses figées et corrigées */
  locked: boolean;
  /** Ordre d'affichage des options, ou ordre de départ (question à ordonner) */
  order: number[];
}

/** Affiche une question, quel que soit son type. Composant contrôlé : la réponse vit chez le parent. */
export function QuestionView({ q, value, onChange, locked, order }: QuestionViewProps) {
  const legendId = useId();
  return (
    <div className="q">
      {q.stem && (
        <div className="q__stem" id={`${legendId}-stem`}>
          <Rich html={q.stem} />
        </div>
      )}
      <fieldset className="q__set" aria-describedby={q.stem ? `${legendId}-stem` : undefined}>
        <legend className="q__text" id={legendId}>
          <Rich html={q.q} />
        </legend>
        {q.type === "multi" && <p className="q__hint">Plusieurs réponses possibles.</p>}
        {q.type === "order" && !locked && <p className="q__hint">Faites glisser les éléments, ou utilisez les flèches, pour les remettre dans l’ordre.</p>}
        {q.type === "match" && !locked && <p className="q__hint">Choisissez une catégorie pour chaque ligne.</p>}
        {(q.type === "single" || q.type === "tf" || q.type === "multi") && (
          <ChoiceList q={q} value={value} onChange={onChange} locked={locked} order={order} />
        )}
        {q.type === "order" && <OrderList q={q} value={value} onChange={onChange} locked={locked} order={order} />}
        {q.type === "match" && <MatchList q={q} value={value} onChange={onChange} locked={locked} />}
      </fieldset>
    </div>
  );
}

/* ---------------------------------------------------------------- choix unique, multiple, vrai/faux */
function ChoiceList({ q, value, onChange, locked, order }: QuestionViewProps) {
  const name = useId();
  const multi = q.type === "multi";
  const options = q.type === "tf" ? TRUE_FALSE : q.type === "single" || q.type === "multi" ? q.options : [];
  const chosen = (i: number) => (multi ? Array.isArray(value) && (value as number[]).includes(i) : value === i);
  const isGood = (i: number) => (q.type === "multi" ? q.answer.includes(i) : "answer" in q && q.answer === i);
  const toggle = (i: number) => {
    if (!multi) return onChange(i);
    const cur = Array.isArray(value) ? (value as number[]) : [];
    const next = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort((a, b) => a - b);
    onChange(next.length ? next : null);
  };
  return (
    <div className={cx("opts", q.type === "tf" && "opts--tf")}>
      {order.map((i) => {
        const c = chosen(i);
        let res: string | undefined;
        let mark = "";
        if (locked) {
          const g = isGood(i);
          if (g && c) [res, mark] = ["correct", "Juste"];
          else if (g) [res, mark] = ["missed", multi ? "À cocher aussi" : "Bonne réponse"];
          else if (c) [res, mark] = ["wrong", "Non"];
        }
        return (
          <label key={i} className="opt" data-res={res} data-checked={c ? "true" : "false"}>
            <input
              className="opt__input"
              type={multi ? "checkbox" : "radio"}
              name={name}
              checked={c}
              disabled={locked}
              onChange={() => toggle(i)}
            />
            <span className={cx("opt__box", multi && "opt__box--square")} aria-hidden="true">
              <Icon name={res === "wrong" ? "cross" : "check"} />
            </span>
            <span className="opt__text">
              <Rich html={options[i]} />
            </span>
            {mark && <span className="opt__res">{mark}</span>}
          </label>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- remettre dans l'ordre (glisser-déposer ou flèches) */
function OrderList({ q, value, onChange, locked, order }: QuestionViewProps & { q: OrderQuestion }) {
  const current = Array.isArray(value) ? (value as number[]) : order;
  const [preview, setPreview] = useState<number[] | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const slots = useRef<{ top: number; bottom: number }[]>([]);
  const shown = preview ?? current;
  const key = shown.join(",");

  // Quand l'ordre change (glisser ou flèches), chaque étiquette glisse de son ancienne place à la nouvelle
  // au lieu de sauter. Positions de mise en page (offsetTop) : indifférentes au défilement de la page.
  const places = useRef(new Map<number, number>());
  useLayoutEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<number, number>();
    Array.from(ol.children).forEach((el, i) => {
      const li = el as HTMLElement;
      const v = shown[i];
      next.set(v, li.offsetTop);
      const before = places.current.get(v);
      if (still || before == null || Math.abs(before - li.offsetTop) < 1 || typeof li.animate !== "function") return;
      li.animate([{ transform: `translateY(${before - li.offsetTop}px)` }, { transform: "none" }], {
        duration: 220,
        easing: "cubic-bezier(0.2, 0.7, 0.2, 1)"
      });
    });
    places.current = next;
  }, [key]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= current.length || from === to) return;
    const next = current.slice();
    const [v] = next.splice(from, 1);
    next.splice(to, 0, v);
    onChange(next);
  };
  const onDown = (e: RPointerEvent<HTMLElement>, item: number) => {
    if (locked || !list.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    slots.current = Array.from(list.current.children).map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    });
    setDragged(item);
    setPreview(current);
  };
  const onMove = (e: RPointerEvent<HTMLElement>) => {
    if (dragged == null || !preview) return;
    const y = e.clientY;
    let target = slots.current.findIndex((s) => y >= s.top && y <= s.bottom);
    if (target < 0) target = y < slots.current[0].top ? 0 : slots.current.length - 1;
    const from = preview.indexOf(dragged);
    if (target !== from) {
      const next = preview.slice();
      next.splice(from, 1);
      next.splice(target, 0, dragged);
      setPreview(next);
    }
  };
  const onUp = () => {
    if (dragged == null) return;
    if (preview) onChange(preview);
    setPreview(null);
    setDragged(null);
  };

  return (
    <ol className="order" ref={list}>
      {shown.map((v, pos) => {
        const res = locked ? (v === pos ? "correct" : "wrong") : undefined;
        const text = stripTags(q.items[v]);
        return (
          <li key={v} className={cx("order__item", dragged === v && "is-dragging")} data-res={res}>
            <span className="order__n">{pos + 1}</span>
            {!locked && (
              <span
                className="order__grip"
                onPointerDown={(e: RPointerEvent<HTMLElement>) => onDown(e, v)}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                aria-hidden="true"
              >
                <Icon name="grip" />
              </span>
            )}
            <span className="order__text">
              <Rich html={q.items[v]} />
            </span>
            {locked ? (
              <span className="order__res">{res === "correct" ? "Bien placé" : `À placer en ${v + 1}`}</span>
            ) : (
              <span className="order__btns">
                <button type="button" className="iconbtn" aria-label={`Monter : ${text}`} disabled={pos === 0} onClick={() => move(pos, pos - 1)}>
                  <Icon name="up" />
                </button>
                <button type="button" className="iconbtn" aria-label={`Descendre : ${text}`} disabled={pos === shown.length - 1} onClick={() => move(pos, pos + 1)}>
                  <Icon name="down" />
                </button>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------------------------------------------- associer */
function MatchList({ q, value, onChange, locked }: Omit<QuestionViewProps, "order"> & { q: MatchQuestion }) {
  const name = useId();
  const choices = matchChoices(q);
  const current = Array.isArray(value) ? (value as (string | null)[]) : q.pairs.map(() => null);
  const set = (i: number, c: string) => {
    const next = current.slice();
    next[i] = c;
    onChange(next);
  };
  return (
    <ul className="match">
      {q.pairs.map((p, i) => {
        const ok = current[i] === p[1];
        return (
          <li key={i} className="match__row" data-res={locked ? (ok ? "correct" : "wrong") : undefined}>
            <span className="match__item" id={`${name}-${i}`}>
              <Rich html={p[0]} />
            </span>
            <span className="match__choices" role="radiogroup" aria-labelledby={`${name}-${i}`}>
              {choices.map((c) => (
                <label key={c} className="mchip" data-checked={current[i] === c ? "true" : "false"}>
                  <input type="radio" name={`${name}-${i}`} checked={current[i] === c} disabled={locked} onChange={() => set(i, c)} />
                  <span>{c}</span>
                </label>
              ))}
            </span>
            {locked && !ok && <span className="match__fix">Réponse attendue : {p[1]}</span>}
          </li>
        );
      })}
    </ul>
  );
}
