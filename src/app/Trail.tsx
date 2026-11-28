import { useEffect, useState } from "react";
import { chapters } from "../data";
import { useReducedMotion } from "../lib/hooks";
import { chapterStatus, useAppState, type ChapterStatus } from "../lib/store";
import { pctLabel } from "../lib/text";
import { shapeElement, tokenFill, tokenStroke } from "../components/ui/Token";
import { cx } from "../lib/text";
import { routeHref } from "../lib/router";
import { TAB_KEYS, TAB_LABELS, type TabKey } from "../types";

/* Le parcours dessiné comme une feuille de test de traçage : des points numérotés reliés dans l'ordre.
   Le trait est encré entre deux étapes terminées, au crayon (pointillés) ailleurs. */

const NODES: [number, number][] = [
  [62, 372], // Début : test de positionnement
  [150, 300],
  [92, 202],
  [190, 116],
  [304, 170],
  [252, 282],
  [366, 334],
  [458, 252],
  [404, 140],
  [506, 66],
  [566, 170],
  [544, 300],
  [470, 392] // Fin : évaluation finale
];

let animatedOnce = false;

export function TrailSheet() {
  const s = useAppState((x) => x);
  const reduced = useReducedMotion();
  const [animate] = useState(() => !animatedOnce);
  const [hot, setHot] = useState<number | null>(null);
  useEffect(() => {
    animatedOnce = true;
  }, []);
  const st: ChapterStatus[] = [
    s.quizzes.pos?.done ? "done" : "empty",
    ...chapters.map((c) => chapterStatus(s, c.id)),
    s.exam.best != null ? "done" : "empty"
  ];
  const segs = NODES.slice(1).map((p, i) => {
    const a = NODES[i];
    const inked = st[i] === "done" && st[i + 1] === "done";
    return { a, b: p, inked, len: Math.hypot(p[0] - a[0], p[1] - a[1]) };
  });
  let delay = 0;
  const labelFor = (i: number) =>
    i === 0 ? "Début : test de positionnement" : i === NODES.length - 1 ? "Fin : évaluation finale notée" : `Chapitre ${i} : ${chapters[i - 1].short}`;
  const hrefFor = (i: number) => routeHref(i === 0 ? "positionnement" : i === NODES.length - 1 ? "final" : `${chapters[i - 1].id}-avant`);
  const statusLabel = { done: "terminé", half: "commencé", empty: "à faire" };
  const entering = animate && !reduced;

  return (
    <figure className={cx("trail-sheet", entering && "is-entering")}>
      <svg viewBox="16 26 600 430" role="group" aria-label="Le parcours du module, du test de positionnement à l’évaluation finale">
        <defs>
          {/* Jetons posés sur la page : ombre courte et nette, puis plus diffuse quand on les soulève */}
          <filter id="trail-tk-shadow" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#12203a" floodOpacity="0.075" />
          </filter>
          <filter id="trail-tk-shadow-hi" x="-40%" y="-40%" width="180%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#12203a" floodOpacity="0.06" />
            <feDropShadow dx="0" dy="9" stdDeviation="7" floodColor="#12203a" floodOpacity="0.075" />
          </filter>
        </defs>
        <g className="trail-sheet__lines" aria-hidden="true">
          {segs.map((g, i) => {
            const d = g.inked && animate && !reduced ? delay : 0;
            if (g.inked) delay += 0.18;
            return (
              <line
                key={i}
                x1={g.a[0]}
                y1={g.a[1]}
                x2={g.b[0]}
                y2={g.b[1]}
                className={cx("trail-sheet__seg", g.inked ? "is-inked" : "is-pencil", g.inked && animate && !reduced && "is-drawing")}
                style={g.inked ? { strokeDasharray: g.len, strokeDashoffset: animate && !reduced ? g.len : 0, animationDelay: `${d}s` } : undefined}
              />
            );
          })}
        </g>
        {NODES.map(([x, y], i) => {
          const end = i === 0 || i === NODES.length - 1;
          const c = end ? null : chapters[i - 1];
          const state = st[i];
          return (
            <a
              key={i}
              href={hrefFor(i)}
              className="trail-sheet__node"
              aria-label={`${labelFor(i)}, ${statusLabel[state]}`}
              style={{ ["--i" as string]: i }}
              onMouseEnter={() => setHot(i)}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot(i)}
              onBlur={() => setHot(null)}
            >
              <g className="trail-sheet__tok" filter="url(#trail-tk-shadow)">
                {c ? (
                  <g transform={`translate(${x - 30} ${y - 30}) scale(1.875)`} style={{ fill: tokenFill(c.color, state), stroke: tokenStroke(c.color, state) }} strokeWidth="1.6" strokeDasharray={state === "empty" ? "3 3" : undefined}>
                    {shapeElement(c.shape)}
                  </g>
                ) : (
                  <circle cx={x} cy={y} r="27" className={cx("trail-sheet__end", state === "done" && "is-done")} />
                )}
              </g>
              <text x={x} y={y + (c?.shape === "triangle" ? 7 : 1)} className={cx("trail-sheet__num", c && state === "done" && c.color !== "yellow" && "is-light")} textAnchor="middle" dominantBaseline="middle">
                {end ? (i === 0 ? "D" : "F") : i}
              </text>
              {end && (
                <text x={x} y={y + 48} className="trail-sheet__caption" textAnchor="middle">
                  {i === 0 ? "Début" : "Fin"}
                </text>
              )}
              <title>{labelFor(i)}</title>
            </a>
          );
        })}
      </svg>
      <figcaption>
        {hot == null ? (
          "Le trait s’encre à mesure que vous terminez les chapitres. Chaque point ouvre son chapitre."
        ) : (
          <>
            <b>{labelFor(hot)}</b>, {statusLabel[st[hot]]}
          </>
        )}
      </figcaption>
    </figure>
  );
}

/** Version verticale, dans le sommaire. */
export function TrailNav({ part, current, tab }: { part: 1 | 2; current: string; tab: TabKey | null }) {
  const s = useAppState((x) => x);
  const list = chapters.filter((c) => c.part === part);
  return (
    <ol className="trail">
      {list.map((c, i) => {
        const st = chapterStatus(s, c.id);
        const prev = i > 0 ? chapterStatus(s, list[i - 1].id) : null;
        const post = s.quizzes[`${c.id}-post`];
        return (
          <li key={c.id} className="trail__item" data-link={prev == null ? "none" : prev === "done" && st === "done" ? "ink" : "pencil"}>
            <a href={routeHref(`${c.id}-avant`)} className="nav-link" aria-current={current === c.id ? (tab && tab !== "avant" ? "true" : "page") : undefined}>
              <span className={cx("trail__token", `is-${st}`)}>
                <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                  <g style={{ fill: tokenFill(c.color, st), stroke: tokenStroke(c.color, st) }} strokeWidth="2" strokeDasharray={st === "empty" ? "3 3" : undefined}>
                    {shapeElement(c.shape)}
                  </g>
                </svg>
              </span>
              <span className="nav-link__text">
                <span className="nav-link__num">{c.n}.</span> {c.short}
                <span className="visually-hidden">, {st === "done" ? "terminé" : st === "half" ? "commencé" : "à faire"}</span>
              </span>
              {post?.done && <span className="nav-link__meta">{pctLabel(post.best)}</span>}
            </a>
            {current === c.id && (
              /* Chapitre ouvert : ses cinq étapes, l'étape affichée en évidence */
              <ol className="trail__steps" aria-label={`Étapes du chapitre ${c.n}`}>
                {TAB_KEYS.map((k, j) => {
                  const here = (tab ?? "avant") === k;
                  const seen = !!s.tabs[c.id]?.[k];
                  return (
                    <li key={k}>
                      <a href={routeHref(`${c.id}-${k}`)} aria-current={here ? "page" : undefined} data-seen={seen && !here ? "true" : undefined}>
                        <span className="trail__stepn" aria-hidden="true">
                          {j + 1}
                        </span>
                        {TAB_LABELS[k]}
                        {seen && !here && <span className="visually-hidden">, déjà vu</span>}
                      </a>
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
}
