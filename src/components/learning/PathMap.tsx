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
          <h3>{part === 1 ? "Partie I. La réhabilitation psychosociale" : "Partie II. La remédiation cognitive"}</h3>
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
                          {c.n}. {c.title}
                        </span>
                        <span className="pathmap__desc">{c.desc}</span>
                        <span className="pathmap__meta">
                          {c.time}, {STATUS[st].toLowerCase()}
                          {post?.done ? `, meilleur score ${pctLabel(post.best)}` : ""}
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
