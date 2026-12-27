import { useMemo } from "react";
import { ESPACE_PRO } from "../../markdown/adresses.mjs";
import { buildDeck, dueCards } from "../lib/leitner";
import { pageFile } from "../lib/router";
import { useAppState } from "../lib/store";
import { Button } from "../components/ui/Button";

const RUBRIQUES = [
  { page: "glossaire", nom: "Glossaire" },
  { page: "biblio", nom: "Bibliographie" },
  { page: "progres", nom: "Progrès" }
];

/** La barre du haut : accueil, retour, nom du cours, rubriques, Chercher. Elle reste en haut quand on descend
    (barre.css du socle). Au téléphone, « Progrès » est sur l'accueil et en bas de page, le nom au-dessus du titre de l'accueil. */
export function TopBar({ current, onSearch }: { current: string; onSearch: () => void }) {
  const surLAccueil = current === "accueil";
  return (
    <header className="haut lx-bande lx-bande--haut barre-fixe">
      <div className="cadre">
        <a href={pageFile("accueil")} className="lx-touche lx-touche--sombre barre-accueil" aria-current={surLAccueil ? "page" : undefined}>
          <span>Accueil</span>
        </a>
        {!surLAccueil && (
          <a href={pageFile("accueil")} className="lx-touche lx-touche--sombre barre-retour">
            <span>Retour</span>
          </a>
        )}
        <p className="marque">
          <Marque />
          <span>Remédiation cognitive</span>
        </p>
        <nav aria-label="Rubriques">
          <ul>
            {RUBRIQUES.map((r) => (
              <li key={r.page} className={`haut__${r.page}`}>
                <a href={pageFile(r.page)} aria-current={current === r.page ? "page" : undefined}>
                  {r.nom}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Button variant="ghost" small icon="search" className="lx-touche--sombre haut__chercher needs-js" onClick={onSearch}>
          <span>Chercher</span>
        </Button>
      </div>
    </header>
  );
}

/** 3 points reliés : le signe du cours. */
function Marque() {
  return (
    <svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true" focusable="false">
      <path d="M15 6 6 23h18Z" fill="none" stroke="var(--papier)" strokeWidth="2" />
      <circle cx="15" cy="6" r="5" fill="var(--corail)" />
      <circle cx="6" cy="23" r="5" fill="var(--papier)" />
      <circle cx="24" cy="23" r="5" fill="var(--papier)" />
    </svg>
  );
}

export function Footer({ onSettings }: { onSettings: () => void }) {
  const flash = useAppState((s) => s.flash);
  const due = useMemo(() => dueCards(buildDeck(flash)).length, [flash]);
  const liens: [string, string, string?][] = [
    ["progres", "Mes progrès"],
    ["revisions", "Révisions espacées", due ? `${due} à revoir` : ""],
    ["positionnement", "Test de positionnement"],
    ["final", "Évaluation finale"],
    ["pedagogie", "Comment ce cours est fait"],
    ["glossaire", "Glossaire"],
    ["biblio", "Bibliographie"]
  ];
  return (
    <footer className="pied lx-bande lx-bande--bas">
      <div className="cadre">
        <nav aria-label="Autres pages">
          <ul>
            {liens.map(([page, nom, note]) => (
              <li key={page}>
                <a href={pageFile(page)}>{nom}</a>
                {note && <span className="pied__note"> ({note})</span>}
              </li>
            ))}
          </ul>
        </nav>
        <p className="pied__pro">
          <a href={ESPACE_PRO}>Espace professionnel</a>
          <span>Pour les professionnels qui ont un compte : des ressources en plus.</span>
        </p>
        <Button variant="ghost" small className="lx-touche--sombre needs-js" onClick={onSettings}>
          Réglages d’affichage
        </Button>
        <p>Les situations cliniques sont fictives. Ce module est une initiation : il ne remplace ni une formation diplômante, ni une supervision.</p>
        <p>Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web</p>
        <div className="pied__logos">
          <img src="logos/crr.jpg" width={143} height={86} alt="Centre ressource de réhabilitation psychosociale" loading="lazy" />
          <img src="logos/psykozy.jpg" width={180} height={81} alt="Association Psy-Kôzy Madagascar" loading="lazy" />
        </div>
      </div>
    </footer>
  );
}
