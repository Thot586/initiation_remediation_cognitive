import { flushSync } from "react-dom";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app/App";
import { currentRoute, routeHref } from "./lib/router";
import "./styles/polices.css";
// Le socle commun (vendor/socle) est une copie vérifiée : on ne la modifie pas ici. Ses jetons passent avant ceux du
// cours, qui gardent le dernier mot.
import "../vendor/socle/jetons.css";
import "./styles/jetons.css";
import "./styles/base.css";
import "../vendor/socle/luxe.css";
import "../vendor/socle/mot.css";
import "../vendor/socle/mot.js";
import "./styles/shell.css";
import "./styles/content.css";
import "./styles/interactive.css";
import "./styles/media.css";
import "./styles/impression.css";
import "../vendor/socle/barre.css";
import "../vendor/socle/naviguer.css";
// En s'exécutant, le module mesure la barre du HTML produit à l'avance.
import { suisLaBarre } from "../vendor/socle/barre.js";
// « Retour » et « i » : une seule écoute pour toute la page.
import "../vendor/socle/naviguer.js";

/** Anciennes adresses de la version à page unique (#ch3-cours) : redirigées vers la page correspondante. */
const LEGACY = /^#(ch\d+(-(avant|cours|exercer|verifier|sources))?|positionnement|bilan1|final|revisions|progres|glossaire|biblio|pedagogie)$/;

document.documentElement.classList.add("js");

/* Impression : volets ouverts le temps d'imprimer. */
window.addEventListener("beforeprint", () => {
  document.querySelectorAll("details:not([open])").forEach((el) => {
    el.setAttribute("open", "");
    el.setAttribute("data-print-open", "");
  });
});
window.addEventListener("afterprint", () => {
  document.querySelectorAll("details[data-print-open]").forEach((el) => {
    el.removeAttribute("open");
    el.removeAttribute("data-print-open");
  });
});

const root = document.getElementById("root");
if (root) {
  const route = currentRoute();
  if (route.page === "accueil" && LEGACY.test(window.location.hash)) {
    window.location.replace(routeHref(window.location.hash.slice(1)));
  } else {
    const app = <App route={route} />;
    // Page produite à l'avance : React reprend le HTML existant. Serveur de développement : rendu complet.
    if (root.dataset.route && root.firstElementChild) hydrateRoot(root, app);
    else {
      flushSync(() => createRoot(root).render(app));
      root.querySelectorAll<HTMLElement>(".barre-fixe").forEach(suisLaBarre);
    }
  }
}
