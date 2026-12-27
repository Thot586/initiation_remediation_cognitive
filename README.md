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
npm run check        # vérifie le contenu, les données et le format
npm run typecheck    # vérification des types (TypeScript strict)
npm run build        # vérifie, puis produit le site dans dist/
npm run videos       # exporte les animations en MP4 (Python, Playwright, ffmpeg)
```

`RC_DIST=/chemin/du/dossier npm run build` écrit le site dans un autre dossier que `dist/`.

`dist/` contient une page HTML complète par chapitre et par rubrique, par exemple `index.html` et `ch3.html`, plus `assets/` (script, styles, polices) et `videos/`. Le dossier s’ouvre tel quel dans un navigateur et se publie sur n’importe quel hébergement de fichiers.

## Modifier le cours

Le mode d’emploi est dans [`contenu/LISEZMOI.md`](contenu/LISEZMOI.md). En bref :

| Pour changer | Fichier |
| --- | --- |
| le texte d’une fiche | `contenu/chapitres/<chapitre>/2-cours.md` |
| la question, le résumé d’une fiche | `contenu/chapitres/<chapitre>/plan.json` |
| une question de quiz | `contenu/donnees/questions/<chapitre>.json` |
| une référence, un sigle | `contenu/donnees/refs.json`, `glossary.json` |
| les droits d’un outil | `contenu/outils.json` |
| adapter une fiche pour Madagascar | dans l’atelier du portail (voir plus bas) |

## Les versions de Madagascar

Les collègues adaptent les fiches dans l’atelier du portail (`espace.fenohasina.fr/adaptations/`). Le cours lit les versions en ligne.

- `node tools/adaptations/originaux.mjs <sortie>` écrit les textes d’origine, à copier dans le portail (`adaptations/originaux.json`). À refaire après un changement du contenu.
- Une page de chapitre demande une fois `https://espace.fenohasina.fr/adaptations/publication.json`, sans témoin, 3 secondes au plus. La dernière réponse bonne reste dans le navigateur et sert si le portail ne répond pas. Ce qui n’a pas la forme attendue est ignoré, et le texte reçu reste du texte.
- L’adresse est écrite dans `src/lib/publication.ts`. Pour un essai : `RC_ADAPTATIONS=http://… npm run build`.
- Sans version en ligne ou sans JavaScript, la page est celle du cours.

## Ce qui a guidé l’architecture

- **Le contenu est une donnée, pas du code.** Le cours est écrit en Markdown et en JSON dans `contenu/`. Chaque fiche, question et référence a un identifiant fixe : des collègues pourront l’adapter depuis un panel.
- **Les pages sont produites à l’avance.** Chaque page est écrite en HTML à la construction. Le texte se lit sans JavaScript. Le script ajoute ensuite les quiz, les animations, la recherche et la progression.
- **Des vérifications automatiques gardent le contenu.** `npm run check` refuse une fiche mal placée, un identifiant inconnu, un champ manquant, une image de chapitre absente ou un tiret cadratin.

## Organisation

```
contenu/                     le texte du cours (voir contenu/LISEZMOI.md)
markdown/
  compile.mjs                compilation du contenu en données : blocs, références, recherche
  donnees.mjs                plan des chapitres, accueil et outils : forme et rangement
  adresses.mjs               adresse de l’espace professionnel
  textes.mjs                 textes adaptables d’une fiche : leur clé et leur remplacement
  table.mjs                  tableaux
scripts/
  build.mjs                  construction : vérification, script, rendu de chaque page, fichiers
  content-plugin.mjs         module « virtual:contenu » pour esbuild et Vite
src/
  main.tsx                   entrée navigateur
  ssr.tsx                    entrée serveur : liste des pages et rendu HTML
  app/                       coquille et gabarits de page
  content/                   types du contenu compilé et rendu des blocs
  components/                blocs du cours, quiz, exercices, graphiques, lecteur d’animation, éléments communs
  illustrations/             schémas et animations SVG
  data/                      lecture typée de contenu/donnees/ et contrôle de sa forme
  lib/                       état enregistré, adresses, correction, révisions, recherche
  styles/                    jetons visuels (jetons.css) et styles
vendor/socle/                copie vérifiée du socle commun : relief (luxe.css), barre fixe (barre.css, barre.js), accueil, retour, « i » et « Fermer » (naviguer.css, naviguer.js)
public/                      images, logos et vidéos, copiés dans dist/
tools/
  check/content.mjs          le contrôle lancé par npm run check et npm run build
  check/essais/              essais du format (plan, textes et versions en ligne) sur un faux cours
  adaptations/originaux.mjs  textes d’origine pour l’atelier du portail
  check/rien-de-perdu.mjs    compare un ancien site construit avec le nouveau
  functest.py                parcours complet dans un navigateur (Playwright)
  videos/                    export MP4 et aperçus des dessins
  ssr/run.mjs                exécute un script de rendu serveur, pour une vérification ponctuelle
```

## Les animations

Une animation est décrite dans un seul fichier de `src/illustrations/animations/` :

- ses étapes (début, titre, sous-titre) ;
- une fonction qui dessine l’image en SVG pour chaque instant `t`.

Le lecteur se pilote comme une vidéo : lecture et pause, barre de progression, étape précédente ou suivante, vitesse, pause après chaque étape (activée par défaut), plein écran et texte complet. Avant la lecture, il affiche l’image finale, et c’est elle qui reste visible sans JavaScript. Si le système demande moins d’animations, chaque étape s’affiche directement dans son état final.

`npm run videos` produit pour chaque animation une vidéo MP4 1280 × 720 avec sous-titres incrustés, à réutiliser dans un diaporama. `python3 tools/videos/planches.py` produit les planches d’images fixes pour la mise au point.

## Conception visuelle

- Un seul thème, clair. Les couleurs, les polices, les tailles, les rayons et les durées du cours ne s’écrivent que dans `src/styles/jetons.css`. Ceux du relief et de la barre fixe viennent du socle.
- Le socle commun (`vendor/socle`) ne se modifie pas ici. Une nouvelle copie se prend depuis le dépôt `fenohasina-socle` : `python3 outils/copie.py <ce dossier>`, puis `python3 outils/verifie.py <ce dossier>`.
- La barre du haut reste en place quand on descend, sur un seul rang : maison, retour, rubriques, recherche. Au téléphone, le nom du cours passe au-dessus du titre de l’accueil, et « Progrès » reste à l’accueil et en bas de page.
- Polices Jost (titres) et Atkinson Hyperlegible Next (texte). Aucun texte sous 16 px.
- Une page répond à une question. L’essentiel tient sur un écran, le détail s’ouvre par « En savoir plus ».
- Accessibilité : clavier, lecteur d’écran, focus visible, mouvement réduit, cibles de 44 px, écran de 320 px.
- La politique de sécurité du site refuse les scripts en ligne.

## Vérifier

- `npm run check` : contenu et format.
- `python3 tools/functest.py` : parcours fonctionnel sur le site construit.
- `node tools/check/rien-de-perdu.mjs <ancien-dist> [nouveau-dist]` : chaque phrase des anciennes pages de chapitre se retrouve dans le nouveau site. Les absences voulues sont dans `tools/check/exceptions.json`, avec leur raison.

## Hors ligne

Le dossier `typings-offline` et `tsconfig.offline.json` ne servent qu’à vérifier les types sans accès au registre npm (`npx tsc -p tsconfig.offline.json`). Après `npm install`, ce sont les déclarations officielles de React qui sont utilisées (`npm run typecheck`).
