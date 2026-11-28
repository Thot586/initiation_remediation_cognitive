import { useEffect, useRef, useState } from "react";
import { chapterContent, pageContent } from "../content";
import { revealElement, useMediaQuery } from "../lib/hooks";
import { takePendingTarget, type Route } from "../lib/router";
import { findTextElement } from "../lib/search";
import { useAppState } from "../lib/store";
import { CopyProvider } from "../components/ui/Copy";
import { PopoverProvider } from "../components/ui/Popover";
import { ToastProvider } from "../components/ui/Toast";
import { ChapterPage } from "./pages/ChapterPage";
import { ContentPage } from "./pages/ContentPage";
import { Home } from "./pages/Home";
import { SearchPalette } from "./SearchPalette";
import { SettingsDialog } from "./SettingsDialog";
import { Footer, Sidebar, TopBar } from "./Shell";

/** Titre de l'onglet du navigateur pour une page. */
export function pageTitle(route: Route): string {
  const isChapter = !!chapterContent[route.page];
  const name = isChapter ? `Chapitre ${route.page.slice(2)}` : route.page === "accueil" ? "Accueil" : (pageContent[route.page]?.title ?? "Accueil");
  return `${name} : initiation à la remédiation cognitive`;
}

export function App({ route }: { route: Route }) {
  const desktop = useMediaQuery("(min-width: 1100px)");
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useTheme();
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

  // Passage trouvé par la recherche : on l'affiche après le chargement de la page.
  useEffect(() => {
    const reveal = () => {
      const target = takePendingTarget();
      const el = target && main.current ? findTextElement(main.current, target) : null;
      if (el) revealElement(el);
      setSearchOpen(false);
    };
    const raf = window.requestAnimationFrame(reveal);
    window.addEventListener("rc-cible", reveal);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("rc-cible", reveal);
    };
  }, []);

  let page;
  if (chapterContent[route.page]) page = <ChapterPage key={route.page} id={route.page} tab={route.tab} />;
  else if (route.page !== "accueil" && pageContent[route.page]) page = <ContentPage key={route.page} page={pageContent[route.page]} />;
  else page = <Home />;

  return (
    <ToastProvider>
      <CopyProvider>
        <PopoverProvider>
          <button type="button" className="skip" onClick={() => main.current?.focus()}>
            Aller au contenu
          </button>
          <TopBar navOpen={navOpen} onMenu={() => setNavOpen(!navOpen)} onSearch={() => setSearchOpen(true)} onSettings={() => setSettingsOpen(true)} />
          <div className="layout">
            <Sidebar current={route.page} tab={route.tab} open={navOpen} desktop={desktop} onClose={() => setNavOpen(false)} />
            <div className="layout__main">
              <main id="main" ref={main} tabIndex={-1}>
                {page}
              </main>
              <Footer />
            </div>
          </div>
          <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
          <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </PopoverProvider>
      </CopyProvider>
    </ToastProvider>
  );
}

/** Thème clair, sombre ou automatique, et taille du texte. */
function useTheme() {
  const theme = useAppState((s) => s.theme);
  const scale = useAppState((s) => s.scale);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  useEffect(() => {
    const dark = theme === "dark" || (theme === "auto" && systemDark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.style.setProperty("--user-scale", String(scale || 1));
  }, [theme, scale, systemDark]);
}
