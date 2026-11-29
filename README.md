# Initiation à la remédiation cognitive

Module d’autoformation pour les soignants de toutes professions qui accompagnent des personnes vivant avec un trouble psychique sévère. Il compte douze chapitres en deux parties : la réhabilitation psychosociale (histoire, postures orientées rétablissement, outils, traitement), puis la remédiation cognitive (principes, programmes, indications, évaluation dont l’ERF et l’ERF-CS, efficacité et limites). Il comprend aussi :

- des quiz avant et après chaque chapitre ;
- des activités et des cas cliniques à embranchements ;
- des schémas, des vidéos pilotables et des tableaux ;
- des révisions espacées et une évaluation finale notée sur 100 ;
- un tableau de bord de progression.

Conception : Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web. Avec le centre ressource de réhabilitation psychosociale et l’association Psy-Kôzy Madagascar.

## Consulter

- **Le site**, version détaillée avec toutes les ressources : https://thot586.github.io/initiation_remediation_cognitive/

Le site est reconstruit et republié automatiquement à chaque envoi sur la branche `main` (GitHub Actions, voir `.github/workflows/pages.yml`).

## Démarrer

Prérequis : Node.js 20 ou plus récent.

```bash
npm install          # React, TypeScript, Vite, analyseur Markdown
npm run dev          # serveur de développement, rechargé à chaque modification (code ou contenu)
npm run check        # vérifie le contenu : syntaxe, références, sigles, quiz, schémas, animations, liens
npm run typecheck    # vérification des types (TypeScript strict)
npm run build        # produit le site dans dist/
npm run videos       # exporte les animations en MP4 (Python, Playwright, ffmpeg)
```

`dist/` contient une page HTML complète par étape, par exemple `index.html` pour l’accueil et `ch3-cours.html`, plus `assets/` (script, styles, polices) et `videos/`. Le dossier s’ouvre tel quel dans un navigateur, sans serveur, et se publie sur n’importe quel hébergement statique.

## Ce qui a guidé l’architecture

- **Le contenu est du texte, pas du code.** Tout le cours est rédigé en Markdown dans `contenu/`, relisible et modifiable sans connaître React. La syntaxe est décrite dans `contenu/LISEZMOI.md`.
- **Les pages sont produites à l’avance.** À la construction, chaque page est rendue en HTML par React côté serveur. Le texte s’affiche immédiatement et reste lisible sans JavaScript. Le script, chargé juste après le premier affichage, reprend ensuite la page pour la rendre interactive : quiz, animations, recherche, progression.
- **TypeScript et des vérifications automatiques servent de garde-fous.** C’est utile notamment quand une IA modifie le code ou le contenu : types stricts, `npm run check` et tests fonctionnels.

## Organisation

```
contenu/                     le texte du module, en Markdown (voir contenu/LISEZMOI.md)
markdown/                    compilation du Markdown en arbre JSON (directives, tableaux, citations, typographie)
scripts/
  build.mjs                  construction : vérification, script client, rendu de chaque page, fichiers statiques
  content-plugin.mjs         module « virtual:contenu » pour esbuild et Vite
src/
  main.tsx                   entrée navigateur : hydratation de la page produite à l’avance
  ssr.tsx                    entrée serveur : liste des pages et rendu HTML
  app/                       coquille (barre, sommaire, parcours, recherche, réglages) et gabarits de page
  content/                   lecture du contenu compilé : rendu des nœuds, index de recherche
  components/
    content/                 accordéons, encadrés, citations, sigles, frises, fiches…
    quiz/                    questions (5 types), quiz, activités, évaluation finale
    learning/                cas, révisions de Leitner, progrès, glossaire, bibliographie, outils interactifs
    charts/                  graphiques avant/après, haltères, barres avec seuil
    media/Animation.tsx      lecteur d’animation : lecture, pause, barre, étapes, vitesse, sous-titres, plein écran
    ui/                      boutons, icônes, jetons, fenêtres, bulles
  illustrations/
    kit.tsx                  nécessaire de dessin (cadres, flèches, pastilles, courbes, minutage)
    schemas/                 un fichier par schéma SVG
    animations/              un fichier par animation (étapes, sous-titres, image calculée à chaque instant)
  data/                      questions, références, glossaire, cartes, cas, programmes (typés)
  lib/                       état et persistance, routage, correction, révisions, recherche, statistiques
  styles/                    jetons de conception, coquille, contenu, éléments interactifs, figures et lecteur
public/videos/               vidéos MP4 exportées (copiées dans dist/videos)
tools/
  functest.py                parcours fonctionnel complet (Playwright)
  check/                     vérification des identifiants du contenu
  videos/                    export MP4, aperçu d’une animation, planche des schémas
  migration/                 scripts ponctuels de migration (version 1 vers TSX, puis TSX vers Markdown)
```

## Les animations

Une animation est décrite dans un seul fichier de `src/illustrations/animations/` :

- ses étapes (début, titre, sous-titre) ;
- une fonction qui dessine l’image en SVG pour chaque instant `t`.

Le lecteur se pilote comme une vidéo : lecture et pause, barre de progression, étape précédente ou suivante, vitesse, pause après chaque étape (activée par défaut), plein écran et texte complet. Avant la lecture, il affiche l’image finale, et c’est elle qui reste visible sans JavaScript. Si le système demande moins d’animations, chaque étape s’affiche directement dans son état final.

`npm run videos` produit pour chaque animation une vidéo MP4 1280 × 720 avec sous-titres incrustés, à réutiliser dans un diaporama. `python3 tools/videos/preview.py dossier identifiant` produit une planche d’images fixes pour la mise au point.

## Conception visuelle

- Jetons géométriques des chapitres, encre marine, papier blanc, marge rose et lignes du cahier Seyès ; mode sombre « ardoise ». Schémas et animations suivent le thème.
- Polices TeX Gyre Schola (lecture) et TeX Gyre Adventor (interface), licence GUST.
- Couleurs des graphiques validées pour les daltonismes ; contrastes des textes au moins 4,5:1.
- Accessibilité : navigation complète au clavier, éléments natifs (`<details>`, `<dialog>`), titres et descriptions des schémas pour les lecteurs d’écran, texte de chaque animation, mouvements réduits respectés.
- Profondeur : le bureau porte un grain très léger (papier en clair, craie sur l’ardoise ; `python3 scripts/make-grain.py` régénère la tuile), la feuille et ce qui est posé dessus restent lisses. Une seconde feuille dépasse sous la page de cours ; « L’essentiel » est une fiche bristol à ligne rouge ; les exercices sont des plateaux creusés où les étiquettes sont en relief.
- Mouvements, tous liés à une action et coupés si le système demande moins d’animations : passage d’une page à l’autre (`src/styles/passages.css`, le contenu glisse dans le sens du parcours, le trait de l’onglet se déplace), étiquette soulevée quand on la saisit et qui glisse à sa nouvelle place, anneaux du tableau de bord qui se remplissent, tronçon du parcours encré depuis la dernière visite de l’accueil, et lui seul.
- Impression (`src/styles/impression.css`) : le chapitre sort comme des feuilles de cahier, volets ouverts, sans barre ni boutons, avec le titre du module et le numéro de page en pied. Contraste renforcé et couleurs forcées du système pris en compte.
- Poids : polices en WOFF2 ; l’index de la recherche est un fichier à part (`assets/recherche.*.js`), chargé à la première ouverture de la recherche.

## Vérifier

- `npm run check` : contenu.
- `python3 tools/functest.py` : vérifications fonctionnelles sur le site construit (adapter le chemin de Chrome si besoin).
- `node tools/ssr/run.mjs fichier.tsx` : exécute un script de rendu serveur (pour des vérifications ponctuelles).

## Hors ligne

Le dossier `typings-offline` et `tsconfig.offline.json` ne servent qu’à vérifier les types sans accès au registre npm (`npx tsc -p tsconfig.offline.json`). Après `npm install`, ce sont les déclarations officielles de React qui sont utilisées (`npm run typecheck`).
