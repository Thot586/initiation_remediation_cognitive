import { useEffect, useRef, useState } from "react";
import { chapterContent, pageContent } from "../content";
import { chapterById } from "../data";
import { takePendingTarget, type Route } from "../lib/router";
import { findTextElement } from "../lib/search";
import { useAppState } from "../lib/store";
import { CopyProvider } from "../components/ui/Copy";
import { PopoverProvider } from "../components/ui/Popover";
import { ToastProvider } from "../components/ui/Toast";
import { elementDeLAncre, montrer, suivreLesAncres } from "./ancres";
import { ChapterPage } from "./pages/ChapterPage";
import { ContentPage } from "./pages/ContentPage";
import { Home } from "./pages/Home";
import { Madagascar } from "./pages/Madagascar";
import { SearchPalette } from "./SearchPalette";
import { SCALE_MIN, SettingsDialog } from "./SettingsDialog";
import { Footer, TopBar } from "./Shell";

/** Titre de l'onglet du navigateur pour une page. */
export function pageTitle(route: Route): string {
  const ch = chapterById[route.page];
  const nom = ch
    ? `Chapitre ${ch.n}, ${chapterContent[route.page].plan.nom}`
    : route.page === "accueil"
      ? "Accueil"
      : route.page === "madagascar"
        ? "Les outils à Madagascar"
        : (pageContent[route.page]?.title ?? "Accueil");
  return `${nom} : initiation à la remédiation cognitive`;
}

export function App({ route }: { route: Route }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useTailleDuTexte();
  const main = useRef<HTMLElement>(null);

  // Raccourcis : Ctrl K, Cmd K ou « / » pour chercher.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Page interactive : React a repris le HTML produit à l'avance.
  useEffect(() => {
    document.documentElement.dataset.ready = "1";
  }, []);

  // Une ancre ouvre les volets qui la cachent.
  useEffect(() => suivreLesAncres(), []);

  // Passage trouvé par la recherche : on l'ouvre et on le surligne.
  useEffect(() => {
    const reveal = () => {
      setSearchOpen(false);
      const texte = takePendingTarget();
      if (!texte || !main.current) return;
      const fiche = elementDeLAncre(window.location.hash);
      if (fiche) montrer(fiche);
      const el = findTextElement(fiche ?? main.current, texte) as HTMLElement | null;
      if (!el) return;
      montrer(el, "center");
      el.classList.add("is-found");
      window.setTimeout(() => el.classList.remove("is-found"), 2400);
    };
    const raf = window.requestAnimationFrame(reveal);
    window.addEventListener("rc-cible", reveal);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("rc-cible", reveal);
    };
  }, []);

  const { page } = route;
  let contenu;
  if (chapterContent[page]) contenu = <ChapterPage key={page} id={page} />;
  else if (page === "madagascar") contenu = <Madagascar />;
  else if (page !== "accueil" && pageContent[page]) contenu = <ContentPage key={page} page={pageContent[page]} />;
  else contenu = <Home />;

  return (
    <ToastProvider>
      <CopyProvider>
        <PopoverProvider>
          <a className="saut" href="#contenu">
            Aller au contenu
          </a>
          <TopBar current={page} onSearch={() => setSearchOpen(true)} />
          <main id="contenu" ref={main} tabIndex={-1} className="cadre">
            {contenu}
          </main>
          <Footer onSettings={() => setSettingsOpen(true)} />
          <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
          <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </PopoverProvider>
      </CopyProvider>
    </ToastProvider>
  );
}

/** Taille du texte réglée par le lecteur. */
function useTailleDuTexte() {
  const scale = useAppState((s) => s.scale);
  useEffect(() => {
    document.documentElement.style.setProperty("--user-scale", String(Math.max(SCALE_MIN, scale || 1)));
  }, [scale]);
}
