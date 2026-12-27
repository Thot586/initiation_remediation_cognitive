/* Ancres : mener à un élément, même caché dans un volet fermé. */

/** Ouvre les volets qui cachent l'élément (et le sien s'il porte data-ouvre), puis y défile et y place le focus. */
export function montrer(el: HTMLElement, block: ScrollLogicalPosition = "start") {
  if (el.hasAttribute("data-ouvre")) {
    const own = el.querySelector<HTMLDetailsElement>(":scope details");
    if (own) own.open = true;
  }
  for (let p: HTMLElement | null = el; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
  el.scrollIntoView({ block, behavior: "instant" });
  const repere = el.querySelector<HTMLElement>(":scope > h2, :scope > h3, :scope > details > summary") ?? el;
  if (!repere.matches("summary, [tabindex]")) repere.tabIndex = -1;
  repere.focus({ preventScroll: true });
}

export function elementDeLAncre(hash: string): HTMLElement | null {
  const id = hash.replace(/^#/, "");
  if (!id) return null;
  try {
    return document.getElementById(decodeURIComponent(id));
  } catch {
    return null; // adresse mal formée
  }
}

/** Suit les ancres de la page : à l'arrivée, à chaque changement, et au second clic sur le même lien. */
export function suivreLesAncres() {
  const aller = () => {
    const el = elementDeLAncre(window.location.hash);
    if (el) montrer(el);
  };
  const clic = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = (e.target as Element).closest?.("a[href]");
    if (!(a instanceof HTMLAnchorElement) || !a.hash || a.target || a.origin !== window.location.origin) return;
    if (a.pathname !== window.location.pathname || a.search !== window.location.search) return;
    const plan = a.closest<HTMLDetailsElement>("details[data-plan-mobile]");
    if (plan) plan.open = false;
    if (a.hash === window.location.hash) aller();
  };
  const raf = window.requestAnimationFrame(aller);
  window.addEventListener("hashchange", aller);
  document.addEventListener("click", clic);
  return () => {
    window.cancelAnimationFrame(raf);
    window.removeEventListener("hashchange", aller);
    document.removeEventListener("click", clic);
  };
}
