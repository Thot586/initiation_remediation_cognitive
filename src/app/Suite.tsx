import { voisins, type etape } from "./parcours";

const Lien = ({ e, sens }: { e: ReturnType<typeof etape>; sens: "avant" | "apres" }) => (
  <a className={`lx-touche suite__${sens}`} href={e.href}>
    <span>
      <small>{sens === "avant" ? "Avant" : "Ensuite"}</small>
      {e.n ? `${e.n}. ` : ""}
      {e.nom}
    </span>
  </a>
);

/** Chapitre précédent et suivant, dans l'ordre du cours. */
export function Suite({ page }: { page: string }) {
  const v = voisins(page);
  if (!v) return null;
  return (
    <nav className="suite" aria-label="Dans l’ordre du cours">
      {v.avant && <Lien e={v.avant} sens="avant" />}
      {v.apres && <Lien e={v.apres} sens="apres" />}
    </nav>
  );
}
