import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import type { Answer, MatchQuestion, OrderQuestion, Question } from "../../types";
import { matchChoices, TRUE_FALSE } from "../../lib/quiz";
import { cx, stripTags } from "../../lib/text";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";
import { Choix } from "./Choix";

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
  const id = useId();
  return (
    <div className="q">
      {q.stem && (
        <div className="q__stem" id={`${id}-stem`}>
          <Rich html={q.stem} />
        </div>
      )}
      <fieldset className="q__set" aria-describedby={q.stem ? `${id}-stem` : undefined}>
        <legend className="q__text">
          <Rich html={q.q} />
        </legend>
        {q.type === "multi" && <p className="q__hint">Plusieurs réponses possibles.</p>}
        {q.type === "order" && !locked && <p className="q__hint">Faites glisser les numéros, ou utilisez les flèches, pour remettre dans l’ordre.</p>}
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
          else if (c) [res, mark] = ["wrong", "Erreur"];
        }
        return (
          <Choix key={i} className="opt" res={res} type={multi ? "checkbox" : "radio"} name={name} checked={c} disabled={locked} onChange={() => toggle(i)}>
            <span>
              <Rich html={options[i]} />
              {mark && <b className="choix__res">{mark}</b>}
            </span>
          </Choix>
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
  const [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const slots = useRef<{ top: number; bottom: number }[]>([]);
  const moved = useRef<{ v: number; up: boolean } | null>(null);
  const shown = preview ?? current;
  const key = shown.join(",");

  // Quand l'ordre change (glisser ou flèches), chaque ligne glisse de son ancienne place à la nouvelle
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
      li.animate([{ transform: `translateY(${before - li.offsetTop}px)` }, { transform: "none" }], { duration: 180, easing: "ease-out" });
    });
    places.current = next;
  }, [key]);

  // Après un déplacement par les flèches, le focus suit l'élément déplacé (sur l'autre flèche en bout de liste).
  useEffect(() => {
    const m = moved.current;
    if (!m) return;
    moved.current = null;
    const [up, down] = Array.from(list.current?.querySelectorAll<HTMLButtonElement>(`[data-v="${m.v}"] button`) ?? []);
    const [same, other] = m.up ? [up, down] : [down, up];
    (same?.disabled ? other : same)?.focus();
  }, [key]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= current.length || from === to) return;
    const next = current.slice();
    const [v] = next.splice(from, 1);
    next.splice(to, 0, v);
    moved.current = { v, up: to < from };
    setSaid(`${stripTags(q.items[v])} : position ${to + 1} sur ${next.length}.`);
    onChange(next);
  };
  const onDown = (e: RPointerEvent<HTMLElement>, item: number) => {
    if (!list.current) return;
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
    <>
      <ol className="order" ref={list}>
        {shown.map((v, pos) => {
          const res = locked ? (v === pos ? "correct" : "wrong") : undefined;
          const text = stripTags(q.items[v]);
          return (
            <li key={v} data-v={v} className={cx("order__item", dragged === v && "is-dragging")} data-res={res}>
              <span
                className={cx("lx-medaillon", !locked && "order__grip")}
                aria-hidden="true"
                {...(!locked && {
                  onPointerDown: (e: RPointerEvent<HTMLElement>) => onDown(e, v),
                  onPointerMove: onMove,
                  onPointerUp: onUp,
                  onPointerCancel: onUp
                })}
              >
                {pos + 1}
              </span>
              <span className="order__text">
                <Rich html={q.items[v]} />
                {locked && <b className="choix__res">{res === "correct" ? "Juste" : `À placer en ${v + 1}`}</b>}
              </span>
              {!locked && (
                <span className="order__btns">
                  <button type="button" className="lx-touche lx-touche--petite" aria-label={`Monter : ${text}`} disabled={pos === 0} onClick={() => move(pos, pos - 1)}>
                    <Icon name="up" />
                  </button>
                  <button type="button" className="lx-touche lx-touche--petite" aria-label={`Descendre : ${text}`} disabled={pos === shown.length - 1} onClick={() => move(pos, pos + 1)}>
                    <Icon name="down" />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" role="status">
        {said}
      </p>
    </>
  );
}

/* ---------------------------------------------------------------- associer */
/** Jusqu'à 3 catégories, toutes sont à l'écran. Au-delà, une liste déroulante par ligne : la question tient sur un téléphone. */
function MatchList({ q, value, onChange, locked }: Omit<QuestionViewProps, "order"> & { q: MatchQuestion }) {
  const name = useId();
  const choices = matchChoices(q);
  const list = choices.length > 3;
  const current = Array.isArray(value) ? (value as (string | null)[]) : q.pairs.map(() => null);
  const set = (i: number, c: string | null) => {
    const next = current.slice();
    next[i] = c;
    onChange(next);
  };
  return (
    <ul className="match">
      {q.pairs.map((p, i) => {
        const ok = current[i] === p[1];
        const rowId = `${name}-${i}`;
        const item = <Rich html={p[0]} />;
        return (
          <li key={i} className="match__row">
            {list && !locked ? (
              <label className="match__item" htmlFor={rowId}>
                {item}
              </label>
            ) : (
              <span className="match__item" id={rowId}>
                {item}
              </span>
            )}
            {!list ? (
              <span className="match__choices" role="radiogroup" aria-labelledby={rowId}>
                {choices.map((c) => (
                  <Choix
                    key={c}
                    className="mchip"
                    name={rowId}
                    res={locked && current[i] === c ? (ok ? "correct" : "wrong") : undefined}
                    checked={current[i] === c}
                    disabled={locked}
                    onChange={() => set(i, c)}
                  >
                    {c}
                  </Choix>
                ))}
              </span>
            ) : locked ? (
              // Après validation, la réponse choisie est écrite en entier : une liste fermée la couperait.
              current[i] && <span className="match__mine">{current[i]}</span>
            ) : (
              <select id={rowId} className="lx-champ" value={current[i] ?? ""} onChange={(e) => set(i, e.target.value || null)}>
                <option value="">Choisir une réponse</option>
                {choices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
            {locked && <b className={cx("choix__res", ok ? "is-ok" : "is-ko")}>{ok ? "Juste" : `Erreur. Réponse attendue : ${p[1]}`}</b>}
          </li>
        );
      })}
    </ul>
  );
}
