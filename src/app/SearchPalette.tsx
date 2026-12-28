import { useDeferredValue, useEffect, useId, useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { chapterContent } from "../content";
import { chapterById } from "../data";
import { keepTarget, pageFile, routeHref } from "../lib/router";
import { loadSearch, search, type Hit } from "../lib/search";
import { TAB_LABELS } from "../types";
import { Modal } from "../components/ui/Modal";
import { changerAncre } from "./ancres";

/** Recherche (touche « Chercher », Ctrl K ou /) : tout le texte du cours, résultats au clavier. */
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Chercher" dit="La recherche lit tout le texte du cours. Écrivez un mot, puis touchez un résultat." className="modal--search">
      <SearchBody onClose={onClose} />
    </Modal>
  );
}

/** Adresse d'un résultat : la fiche qui contient le texte, sinon la partie. */
function hitHref({ entry }: Hit) {
  if (entry.ancre) return `${pageFile(entry.page)}#${entry.ancre === "@outils" ? "outils" : entry.ancre}`;
  return routeHref(entry.tab ? `${entry.page}-${entry.tab}` : entry.page);
}

/** « Chapitre 8, Les principes : Le transfert » */
function hitPlace({ entry }: Hit) {
  const content = chapterContent[entry.page];
  if (!content) return entry.title;
  const fiche = content.plan.groupes.flatMap((g) => g.fiches).find((f) => f.id === entry.ancre);
  const detail = fiche?.titre || (entry.tab ? TAB_LABELS[entry.tab] : "");
  return `Chapitre ${chapterById[entry.page].n}, ${content.plan.nom}${detail ? ` : ${detail}` : ""}`;
}

function SearchBody({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const deferred = useDeferredValue(q);
  const [index, setIndex] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let live = true;
    loadSearch().then(
      () => live && setIndex("ready"),
      () => live && setIndex("error")
    );
    return () => {
      live = false;
    };
  }, []);
  const hits = useMemo(() => (index === "ready" ? search(deferred) : []), [deferred, index]);
  const listId = useId();
  const go = (h: Hit) => {
    onClose();
    const href = hitHref(h);
    keepTarget(h.entry.text);
    const [file, anchor] = href.split("#");
    if (window.location.pathname.endsWith(`/${file}`) || (file === "index.html" && window.location.pathname.endsWith("/"))) {
      if (anchor) changerAncre(`#${anchor}`);
      window.dispatchEvent(new Event("rc-cible"));
    } else window.location.assign(href);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(hits.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    }
  };
  return (
    <div className="search">
      <div className="search__field">
        <input
          data-focus
          className="lx-champ"
          type="search"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-activedescendant={hits[active] ? `${listId}-${active}` : undefined}
          aria-label="Chercher dans le cours"
          placeholder="Un mot, un sigle…"
          value={q}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
        />
      </div>
      <p className="small" role="status">
        {q.trim().length < 2
          ? "Par exemple : transfert, PSI, emploi accompagné, ERF-CS."
          : index === "loading"
            ? "Préparation de la recherche…"
            : index === "error"
              ? "La recherche n’a pas pu se charger. Fermez puis rouvrez-la."
              : hits.length
                ? `${hits.length}${hits.length === 40 ? " premiers" : ""} résultat${hits.length > 1 ? "s" : ""}.`
                : "Aucun résultat. Essayez un autre mot."}
      </p>
      <ul className="search__list" id={listId} role="listbox" aria-label="Résultats">
        {hits.map((h, i) => (
          <li key={i} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
            <button type="button" className="search__hit" tabIndex={-1} onMouseEnter={() => setActive(i)} onClick={() => go(h)}>
              <span className="search__where">{hitPlace(h)}</span>
              <span>
                {h.cut.before && "… "}
                {h.parts.map((p, k) => (p.mark ? <mark key={k}>{p.text}</mark> : <span key={k}>{p.text}</span>))}
                {h.cut.after && " …"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
