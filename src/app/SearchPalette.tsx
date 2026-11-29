import { useDeferredValue, useEffect, useId, useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { navigate } from "../lib/router";
import { loadSearch, search, type Hit } from "../lib/search";
import { Icon } from "../components/ui/Icon";
import { Modal } from "../components/ui/Modal";

const TAB_LABEL: Record<string, string> = { avant: "Avant", cours: "Cours", exercer: "S’exercer", verifier: "Vérifier", sources: "Sources" };

/** Palette de recherche (Ctrl K ou /) : tout le texte du module, résultats au clavier. */
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Rechercher dans le module" hideTitle className="modal--search">
      <SearchBody onClose={onClose} />
    </Modal>
  );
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
    navigate(h.entry.tab ? `${h.entry.page}-${h.entry.tab}` : h.entry.page, h.entry.text);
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
        <Icon name="search" />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-activedescendant={hits[active] ? `${listId}-${active}` : undefined}
          aria-label="Rechercher dans le module"
          placeholder="Un mot, un sigle, une notion…"
          value={q}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
        />
      </div>
      <p className="small search__count" role="status">
        {q.trim().length < 2
          ? "Par exemple : transfert, PSI, emploi accompagné, ERF-CS."
          : index === "loading"
            ? "Préparation de la recherche…"
            : index === "error"
              ? "La recherche n’a pas pu se charger. Fermez puis rouvrez-la pour réessayer."
              : hits.length
                ? `${hits.length}${hits.length === 40 ? " premiers" : ""} résultat(s).`
                : "Aucun résultat. Essayez un autre mot."}
      </p>
      <ul className="search__list" id={listId} role="listbox" aria-label="Résultats">
        {hits.map((h, i) => (
          <li key={`${h.entry.page}-${h.entry.tab}-${i}`} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
            <button type="button" className="search__hit" tabIndex={-1} onMouseEnter={() => setActive(i)} onClick={() => go(h)}>
              <span className="search__where">
                {h.entry.title}
                {h.entry.tab ? `, ${TAB_LABEL[h.entry.tab]}` : ""}
              </span>
              <span className="search__snippet">
                {h.cut.before && "… "}
                {h.parts.map((p, k) => (p.mark ? <mark key={k}>{p.text}</mark> : <span key={k}>{p.text}</span>))}
                {h.cut.after && " …"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="search__keys small" aria-hidden="true">
        <kbd>↑</kbd> <kbd>↓</kbd> pour parcourir, <kbd>Entrée</kbd> pour ouvrir, <kbd>Échap</kbd> pour fermer
      </p>
    </div>
  );
}
