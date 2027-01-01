/* Ancres : mener à un élément, même caché dans un volet fermé. */

/** Ouvre les volets qui cachent l'élément (et le sien s'il porte data-ouvre), puis y défile et y place le focus. */
export function montrer(el: HTMLElement, block: ScrollLogicalPosition = "start") {
  if (el.hasAttribute("data-ouvre")) {
    const own = el.querySelector<HTMLDetailsElement>(":scope details");
    if (own) own.open = true;
  }
  for (let p: HTMLElement | null = el; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
  el.scrollIntoView({ block, behavior: "instant" });
  const repere = el.querySelector<HTMLElement>(":scope > h2, :scope > h3, :scope > details > summary, :scope > [data-ancre-focus]") ?? el;
  placerFocus(repere);
}

function placerFocus(repere: HTMLElement) {
  if (!repere.matches("a[href], button, summary, [tabindex]")) repere.tabIndex = -1;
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
const blocs = "p, li, h1, h2, h3, h4, dt, dd, summary, figcaption, td, th";

type Repere = { id: string; bloc: number; haut: number };
type Lecture = { y: number; volets: number[]; focus: number; idFocus?: string; hautFocus?: number; repere?: Repere };
let dernierFocus: HTMLElement | null = null;

function bordDeLecture() {
  const barre = document.querySelector<HTMLElement>(".barre-fixe");
  return Math.max(0, barre?.getBoundingClientRect().bottom ?? 0);
}

function repereDeLecture(): Repere | undefined {
  const main = document.querySelector("main");
  if (!main) return;
  // Le passage proche du haut de la fenêtre permet de retrouver le texte après un changement de mise en page.
  const x = window.innerWidth / 2;
  const bord = bordDeLecture();
  for (const distance of [16, 48, 96, 160]) {
    const bloc = document.elementFromPoint(x, bord + distance)?.closest<HTMLElement>(blocs);
    if (!bloc || !main.contains(bloc)) continue;
    const section = bloc.closest<HTMLElement>("[id]") ?? main;
    const index = Array.from(section.querySelectorAll(blocs)).indexOf(bloc);
    return { id: section.id, bloc: index, haut: bloc.getBoundingClientRect().top };
  }
}

function blocDuRepere(repere: Repere) {
  const section = document.getElementById(repere.id);
  return repere.bloc < 0 ? section : section?.querySelectorAll<HTMLElement>(blocs)[repere.bloc];
}

function retenirLaLecture() {
  const selection = document.activeElement;
  const precedent = dernierFocus?.getBoundingClientRect();
  const actif = selection instanceof HTMLElement && selection.closest("main") ? selection
    : precedent && precedent.bottom > bordDeLecture() && precedent.top < window.innerHeight ? dernierFocus : null;
  const focus = actif && controles().indexOf(actif);
  const nom = actif?.closest("main") && actif.id;
  const boite = actif?.getBoundingClientRect();
  const visible = boite && boite.bottom > bordDeLecture() && boite.top < window.innerHeight;
  const lecture: Lecture = {
    y: window.scrollY,
    volets: volets().flatMap((volet, index) => volet.open ? [index] : []),
    focus: focus ?? -1,
    idFocus: nom || undefined,
    hautFocus: visible && (nom || (focus ?? -1) >= 0) ? boite.top : undefined,
    repere: repereDeLecture(),
  };
  try {
    window.history.replaceState({ ...window.history.state, lecture }, "");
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
  let reprise: AbortController | undefined;
  let image = 0;
  const retenirApresDefilement = () => {
    window.clearTimeout(attente);
    attente = window.setTimeout(retenirLaLecture, 150);
  };
  const retenirFocus = (e: FocusEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest("main")) dernierFocus = e.target;
  };
  const revenir = () => {
    reprise?.abort();
    window.cancelAnimationFrame(image);
    window.clearTimeout(attente);
    const lecture = window.history.state?.lecture as Lecture | undefined;
    if (!lecture || !Number.isFinite(lecture.y) || !Array.isArray(lecture.volets)) {
      const el = elementDeLAncre(window.location.hash);
      if (el) montrer(el);
      return;
    }
    const ouverts = new Set(lecture.volets);
    volets().forEach((volet, index) => { volet.open = ouverts.has(index); });

    const arret = new AbortController();
    reprise = arret;
    const { signal } = arret;
    const annuler = () => arret.abort();
    for (const geste of ["wheel", "pointerdown", "keydown", "touchstart", "pagehide"]) {
      window.addEventListener(geste, annuler, { signal, capture: true, passive: true });
    }
    image = window.requestAnimationFrame(() => {
      if (signal.aborted) return;
      const focus = lecture.idFocus ? document.getElementById(lecture.idFocus) : controles()[lecture.focus];
      if (focus) placerFocus(focus);
      const recaler = () => {
        const bloc = lecture.hautFocus != null && focus?.getClientRects().length ? focus
          : lecture.repere && blocDuRepere(lecture.repere);
        const haut = bloc === focus ? lecture.hautFocus : lecture.repere?.haut;
        const top = bloc?.getClientRects().length && haut != null
          ? window.scrollY + bloc.getBoundingClientRect().top - haut
          : lecture.y;
        window.scrollTo({ top, behavior: "instant" });
      };
      recaler();
      // La police de secours permet de reprendre dès maintenant. La police finale peut déplacer le passage.
      if (document.fonts.status === "loading") {
        void document.fonts.ready.then(() => {
          if (!signal.aborted) {
            recaler();
            annuler();
          }
        });
      } else annuler();
    });
  };
  const clic = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = (e.target as Element).closest?.("a[href]");
    if (!(a instanceof HTMLAnchorElement) || !a.hash || a.target || a.hasAttribute("download") || a.origin !== window.location.origin) return;
    if (a.pathname !== window.location.pathname || a.search !== window.location.search) return;
    const cible = elementDeLAncre(a.hash);
    if (!cible) return;
    e.preventDefault();
    reprise?.abort();
    changerAncre(a.hash);
    const plan = a.closest<HTMLDetailsElement>("details[data-plan-mobile]");
    if (plan) plan.open = false;
    montrer(cible);
  };
  const auClavier = (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    window.removeEventListener("keydown", auClavier);
    document.querySelector<HTMLElement>("h1[data-arrivee]")?.removeAttribute("data-arrivee");
  };
  const raf = window.requestAnimationFrame(() => {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navigation?.type === "back_forward") {
      if (window.history.state?.lecture) window.history.scrollRestoration = "manual";
      revenir();
    } else {
      const el = elementDeLAncre(window.location.hash);
      if (el) montrer(el);
      else if (document.activeElement === document.body) {
        const titre = document.querySelector<HTMLElement>("main h1");
        if (titre) {
          // Le lecteur d'écran lit le titre. Sans appui sur Tab, aucun cadre ne l'entoure (interactive.css).
          titre.dataset.arrivee = "";
          window.addEventListener("keydown", auClavier);
          placerFocus(titre);
        }
      }
    }
  });
  window.addEventListener("pagehide", retenirLaLecture);
  window.addEventListener("popstate", revenir);
  window.addEventListener("scroll", retenirApresDefilement, { passive: true });
  document.addEventListener("focusin", retenirFocus);
  document.addEventListener("click", clic);
  return () => {
    window.cancelAnimationFrame(raf);
    window.cancelAnimationFrame(image);
    reprise?.abort();
    window.clearTimeout(attente);
    window.removeEventListener("pagehide", retenirLaLecture);
    window.removeEventListener("popstate", revenir);
    window.removeEventListener("scroll", retenirApresDefilement);
    document.removeEventListener("focusin", retenirFocus);
    document.removeEventListener("click", clic);
    window.removeEventListener("keydown", auClavier);
    dernierFocus = null;
  };
}
