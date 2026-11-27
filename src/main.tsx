import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app/App";
import { currentRoute, routeHref } from "./lib/router";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/shell.css";
import "./styles/content.css";
import "./styles/interactive.css";
import "./styles/media.css";

/** Anciennes adresses de la version à page unique (#ch3-cours) : redirigées vers la page correspondante. */
const LEGACY = /^#(ch\d+(-(avant|cours|exercer|verifier|sources))?|positionnement|bilan1|final|revisions|progres|glossaire|biblio|pedagogie)$/;

document.documentElement.classList.add("js");

const root = document.getElementById("root");
if (root) {
  const route = currentRoute();
  if (route.page === "accueil" && LEGACY.test(window.location.hash)) {
    window.location.replace(routeHref(window.location.hash));
  } else {
    const app = <App route={route} />;
    // Page produite à l'avance : React reprend le HTML existant. Serveur de développement : rendu complet.
    if (root.dataset.route && root.firstElementChild) hydrateRoot(root, app);
    else createRoot(root).render(app);
  }
}
