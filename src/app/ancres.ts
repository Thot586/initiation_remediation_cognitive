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

const volets = () => Array.from(document.querySelectorAll<HTMLDetailsElement>("main details"));
const controles = () => Array.from(document.querySelectorAll<HTMLElement>("main a[href], main button, main summary"));

function retenirLaLecture() {
  try {
    window.history.replaceState({
      ...window.history.state,
      lecture: {
        y: window.scrollY,
        volets: volets().flatMap((volet, index) => volet.open ? [index] : []),
        focus: controles().indexOf(document.activeElement as HTMLElement)
      }
    }, "");
  } catch { /* le navigateur conserve sa reprise native */ }
}

export function changerAncre(hash: string) {
  if (hash === window.location.hash) return;
  retenirLaLecture();
  window.history.pushState(null, "", hash);
}

/** Un lien donne le focus à sa cible. L'historique rend la position de lecture. */
export function suivreLesAncres() {
  let attente = 0;
  const retenirApresDefilement = () => {
    window.clearTimeout(attente);
    attente = window.setTimeout(retenirLaLecture, 150);
  };
  const revenir = () => {
    window.clearTimeout(attente);
    const lecture = window.history.state?.lecture;
    if (!lecture || !Number.isFinite(lecture.y) || !Array.isArray(lecture.volets)) return;
    const ouverts = new Set(lecture.volets);
    volets().forEach((volet, index) => { volet.open = ouverts.has(index); });
    void document.fonts.ready.then(() => window.requestAnimationFrame(() => {
      controles()[lecture.focus]?.focus({ preventScroll: true });
      window.scrollTo({ top: lecture.y, behavior: "instant" });
    }));
  };
  const clic = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = (e.target as Element).closest?.("a[href]");
    if (!(a instanceof HTMLAnchorElement) || !a.hash || a.target || a.hasAttribute("download") || a.origin !== window.location.origin) return;
    if (a.pathname !== window.location.pathname || a.search !== window.location.search) return;
    const cible = elementDeLAncre(a.hash);
    if (!cible) return;
    e.preventDefault();
    changerAncre(a.hash);
    const plan = a.closest<HTMLDetailsElement>("details[data-plan-mobile]");
    if (plan) plan.open = false;
    montrer(cible);
  };
  const raf = window.requestAnimationFrame(() => {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navigation?.type === "back_forward") revenir();
    else {
      const el = elementDeLAncre(window.location.hash);
      if (el) montrer(el);
    }
  });
  window.addEventListener("pagehide", retenirLaLecture);
  window.addEventListener("popstate", revenir);
  window.addEventListener("scroll", retenirApresDefilement, { passive: true });
  document.addEventListener("click", clic);
  return () => {
    window.cancelAnimationFrame(raf);
    window.clearTimeout(attente);
    window.removeEventListener("pagehide", retenirLaLecture);
    window.removeEventListener("popstate", revenir);
    window.removeEventListener("scroll", retenirApresDefilement);
    document.removeEventListener("click", clic);
  };
}
