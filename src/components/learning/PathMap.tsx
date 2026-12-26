import { etape, etat, PARCOURS } from "../../app/parcours";
import { useAppState } from "../../lib/store";

/** Tout le cours dans l'ordre, avec l'état de chaque étape. */
export function PathMap() {
  const s = useAppState((x) => x);
  return (
    <ol className="ordre">
      {PARCOURS.map((page) => {
        const e = etape(page);
        const st = etat(s, page);
        return (
          <li key={page}>
            <a href={e.href}>
              <span className={e.n ? "ordre__n lx-medaillon" : "ordre__n"} aria-hidden="true">
                {e.n ?? ""}
              </span>
              <span className="ordre__nom">
                {e.n ? <span className="visually-hidden">Chapitre {e.n} : </span> : null}
                {e.nom}
              </span>
              <span className="ordre__info">{st || e.duree}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
