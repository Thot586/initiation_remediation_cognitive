import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app/App";
import { currentRoute, routeHref } from "./lib/router";
import "./styles/polices.css";
import "./styles/jetons.css";
import "./styles/base.css";
import "./styles/luxe.css";
import "./styles/shell.css";
import "./styles/content.css";
import "./styles/interactive.css";
import "./styles/media.css";
import "./styles/impression.css";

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
    else createRoot(root).render(app);
  }
}
