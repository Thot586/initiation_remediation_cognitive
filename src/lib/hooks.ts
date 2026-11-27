import { useEffect, useState, useSyncExternalStore } from "react";

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Vrai sur Mac et iPhone (pour afficher ⌘ plutôt que Ctrl) ; faux pendant le rendu serveur et l'hydratation. */
export function useIsMac() {
  return useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** Horloge qui avance chaque seconde tant que `active` est vrai. */
export function useNow(active: boolean, every = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), every);
    return () => window.clearInterval(id);
  }, [active, every]);
  return now;
}

/** Fait défiler jusqu'à l'élément et le met brièvement en évidence. */
export function revealElement(el: Element) {
  let p = el.parentElement;
  while (p) {
    if (p.tagName === "DETAILS") (p as HTMLDetailsElement).open = true;
    p = p.parentElement;
  }
  el.scrollIntoView({ block: "center" });
  el.classList.add("is-found");
  window.setTimeout(() => el.classList.remove("is-found"), 2400);
}
