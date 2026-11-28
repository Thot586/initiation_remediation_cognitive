import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { buildDeck, dueCards } from "../lib/leitner";
import { setTheme, useAppState } from "../lib/store";
import { cx, pct, pctLabel } from "../lib/text";
import { useIsMac, useMediaQuery } from "../lib/hooks";
import type { Shape, TabKey, TokenColor } from "../types";
import { Icon } from "../components/ui/Icon";
import { shapeElement, Token, tokenFill } from "../components/ui/Token";
import { TrailNav } from "./Trail";
import { routeHref } from "../lib/router";

/* ---------------------------------------------------------------- barre du haut */
export function TopBar({ navOpen, onMenu, onSearch, onSettings }: { navOpen: boolean; onMenu: () => void; onSearch: () => void; onSettings: () => void }) {
  const mac = useIsMac();
  return (
    <header className="topbar">
      <button type="button" className="iconbtn topbar__menu" aria-label={navOpen ? "Fermer le sommaire" : "Ouvrir le sommaire"} aria-expanded={navOpen} aria-controls="sidebar" onClick={onMenu} data-tip={navOpen ? "Fermer le sommaire" : "Sommaire"} data-tip-align="start">
        <Icon name={navOpen ? "close" : "menu"} />
      </button>
      <a href={routeHref("accueil")} className="brand">
        <BrandMark />
        <span className="brand__long">Initiation à la remédiation cognitive</span>
        <span className="brand__short">Remédiation cognitive</span>
      </a>
      <button type="button" className="searchbtn" onClick={onSearch} aria-label="Rechercher dans le module" data-tip="Rechercher" data-tip-align="end">
        <Icon name="search" />
        <span className="searchbtn__label">Rechercher</span>
        <kbd>{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <ThemeToggle />
      <button type="button" className="iconbtn" aria-label="Ouvrir les réglages" onClick={onSettings} data-tip="Réglages" data-tip-align="end">
        <Icon name="settings" />
      </button>
    </header>
  );
}

/** Bascule clair / sombre en un clic ; le réglage « comme l'appareil » reste dans les réglages. */
function ThemeToggle() {
  const theme = useAppState((x) => x.theme);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const dark = theme === "dark" || (theme === "auto" && systemDark);
  const label = dark ? "Passer en mode clair" : "Passer en mode sombre";
  return (
    <button type="button" className="iconbtn" aria-label={label} data-tip={dark ? "Mode clair" : "Mode sombre"} data-tip-align="end" onClick={() => setTheme(dark ? "light" : "dark")}>
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}

function BrandMark() {
  const marks: [Shape, TokenColor, number, number][] = [
    ["circle", "blue", 0, 6],
    ["triangle", "yellow", 13, 0],
    ["square", "red", 13, 13]
  ];
  return (
    <svg className="brand__mark" viewBox="0 0 30 30" aria-hidden="true" focusable="false">
      {marks.map(([shape, color, x, y]) => (
        <g key={shape} transform={`translate(${x} ${y}) scale(0.5)`} style={{ fill: tokenFill(color, "done"), stroke: "var(--ink)" }} strokeWidth="3">
          {shapeElement(shape)}
        </g>
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------------- sommaire */
function NavLink({ href, page, current, token, children, meta }: { href: string; page: string; current: string; token: ReactNode; children: ReactNode; meta?: ReactNode }) {
  return (
    <li>
      <a href={href} className="nav-link" aria-current={current === page ? "page" : undefined}>
        {token}
        <span className="nav-link__text">{children}</span>
        {meta != null && meta !== "" && <span className="nav-link__meta">{meta}</span>}
      </a>
    </li>
  );
}

export function Sidebar({ current, tab, open, desktop, onClose }: { current: string; tab: TabKey | null; open: boolean; desktop: boolean; onClose: () => void }) {
  const s = useAppState((x) => x);
  const deck = useMemo(() => buildDeck(s.flash), [s.flash]);
  const due = dueCards(deck).length;
  const pos = s.quizzes.pos;
  const bilan = s.quizzes.bilan1;
  const hidden = !desktop && !open;
  const asideRef = useRef<HTMLElement>(null);
  /* Le sommaire se place sur la page affichée, pour qu'on la voie sans le faire défiler. */
  useEffect(() => {
    const aside = asideRef.current;
    if (!aside || hidden) return;
    const el = aside.querySelector<HTMLElement>('.trail__steps [aria-current="page"], .nav-link[aria-current]');
    if (!el) return;
    const a = aside.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < a.top + 40 || r.bottom > a.bottom - 40) aside.scrollTop += r.top - a.top - a.height / 3;
  }, [current, tab, hidden]);
  return (
    <>
      <aside id="sidebar" ref={asideRef} className="sidebar" data-open={open ? "true" : "false"} inert={hidden ? true : undefined} aria-label="Sommaire du module">
        <nav onClick={(e: { target: EventTarget }) => (e.target as HTMLElement).closest("a") && onClose()}>
          <ul className="nav-list">
            <NavLink href={routeHref("accueil")} page="accueil" current={current} token={<Token shape="circle" color="ink" />}>
              Accueil
            </NavLink>
            <NavLink href={routeHref("positionnement")} page="positionnement" current={current} token={<Token shape="square" color="ink" state={pos?.done ? "done" : "empty"} />} meta={pos?.done ? pctLabel(pos.last) : ""}>
              Test de positionnement
            </NavLink>
          </ul>
          <p className="nav__part">Partie I. Réhabilitation psychosociale</p>
          <TrailNav part={1} current={current} tab={tab} />
          <ul className="nav-list">
            <NavLink href={routeHref("bilan1")} page="bilan1" current={current} token={<Token shape="star" color="violet" state={bilan?.done ? "done" : "empty"} />} meta={bilan?.done ? pctLabel(bilan.best) : ""}>
              Bilan de la partie I
            </NavLink>
          </ul>
          <p className="nav__part">Partie II. Remédiation cognitive</p>
          <TrailNav part={2} current={current} tab={tab} />
          <ul className="nav-list">
            <NavLink href={routeHref("final")} page="final" current={current} token={<Token shape="star" color="yellow" state={s.exam.best != null ? "done" : "empty"} />} meta={s.exam.best != null ? `${pct(s.exam.best)}/100` : ""}>
              Évaluation finale notée
            </NavLink>
          </ul>
          <p className="nav__part">Ressources</p>
          <ul className="nav-list">
            <NavLink href={routeHref("revisions")} page="revisions" current={current} token={<Token shape="square" color="green" state="empty" />} meta={due ? <span className="badge">{due}</span> : ""}>
              Révisions espacées
              {due > 0 && <span className="visually-hidden">, {due} carte(s) à revoir</span>}
            </NavLink>
            <NavLink href={routeHref("progres")} page="progres" current={current} token={<Token shape="circle" color="blue" state="empty" />}>
              Mes progrès
            </NavLink>
            <NavLink href={routeHref("glossaire")} page="glossaire" current={current} token={<Token shape="diamond" color="red" state="empty" />}>
              Glossaire des sigles
            </NavLink>
            <NavLink href={routeHref("biblio")} page="biblio" current={current} token={<Token shape="hexagon" color="yellow" state="empty" />}>
              Bibliographie
            </NavLink>
            <NavLink href={routeHref("pedagogie")} page="pedagogie" current={current} token={<Token shape="triangle" color="violet" state="empty" />}>
              Comment ce module est conçu
            </NavLink>
          </ul>
        </nav>
      </aside>
      <div className={cx("scrim", open && !desktop && "is-open")} onClick={onClose} aria-hidden="true" />
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__logos">
        <img src="logos/crr.jpg" width={143} height={86} alt="Centre ressource de réhabilitation psychosociale" loading="lazy" />
        <img src="logos/psykozy.jpg" width={180} height={81} alt="Association Psy-Kôzy Madagascar" loading="lazy" />
      </div>
      <p>Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web</p>
    </footer>
  );
}
