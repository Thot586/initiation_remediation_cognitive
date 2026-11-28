import { chapters } from "../../data";
import { chapterStatus, useAppState } from "../../lib/store";
import { pctLabel } from "../../lib/text";
import { Token } from "../ui/Token";
import { routeHref } from "../../lib/router";

const STATUS = { done: "Terminé", half: "Commencé", empty: "À faire" } as const;

/** Sommaire détaillé des deux parties, avec l'état de chaque chapitre. */
export function PathMap() {
  const s = useAppState((x) => x);
  return (
    <div className="pathmap">
      {[1, 2].map((part) => (
        <section key={part} className="pathmap__part" aria-label={part === 1 ? "Partie I" : "Partie II"}>
          <h3>
            <span className="pathmap__kicker">{part === 1 ? "Partie I" : "Partie II"}</span>
            {part === 1 ? "La réhabilitation psychosociale" : "La remédiation cognitive"}
          </h3>
          <ol>
            {chapters
              .filter((c) => c.part === part)
              .map((c) => {
                const st = chapterStatus(s, c.id);
                const post = s.quizzes[`${c.id}-post`];
                return (
                  <li key={c.id}>
                    <a href={routeHref(`${c.id}-avant`)} className="pathmap__link">
                      <Token shape={c.shape} color={c.color} state={st} />
                      <span className="pathmap__text">
                        <span className="pathmap__title">
                          <span className="pathmap__n">{c.n}</span> {c.title}
                        </span>
                        <span className="pathmap__desc">{c.desc}</span>
                        <span className="pathmap__meta">
                          {st !== "empty" && <span className={`pathmap__status is-${st}`}>{STATUS[st]}</span>}
                          <span>
                            {c.time}
                            {st === "empty" && <span className="visually-hidden">, {STATUS[st].toLowerCase()}</span>}
                          </span>
                          {post?.done && <span>Meilleur score {pctLabel(post.best)}</span>}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
