# Diaporama de l’oral

`Initiation_remediation_cognitive.pptx` est la trame de la présentation orale : une demi-journée, en deux parties. Le site garde la version détaillée ; le diaporama en reprend le plan, en plus court.

| Section | Contenu |
|---|---|
| Ouverture | titre, plan général |
| Introduction | trois mots (réhabilitation, rétablissement, remédiation), pourquoi la cognition compte, les quatre dimensions du rétablissement |
| Partie I. La réhabilitation psychosociale | histoire en cinq époques, postures orientées rétablissement, parcours et boîte à outils, le traitement au service du rétablissement (charges cognitives, réduction hyperbolique, benzodiazépines et correcteurs) |
| Partie II. La remédiation cognitive | pourquoi la cognition compte, principes, indications et programmes, étapes dont l’évaluation (ERF, ERF-CS), efficacité et limites |
| Conclusion | le parcours de Mme L., références |

Chaque partie suit la même trame : vrai ou faux, cas de Mme L. en trois temps, objectifs, chapitres avec rappel du plan, activité faisable en salle, trois idées à retenir, quiz de huit questions (réponses sur des diapositives séparées), clôture avec un travail à faire. Les notes de l’orateur portent les réponses attendues et les renvois au site. Mme L. est un cas fictif.

## Modifier et reconstruire

Prérequis : Node.js 20 ou plus récent.

```bash
cd diaporama
npm install
npm run build        # réécrit Initiation_remediation_cognitive.pptx
```

- Tout le contenu est dans `build_deck.js` : thème, gabarits, puis une fonction par diapositive, dans l’ordre de la présentation.
- `img/` : schémas du site rendus en PNG. Pour en rendre de nouveaux, depuis la racine du dépôt après `npm install` : `python3 diaporama/render_figs.py identifiant…` (Python, Playwright et Chrome).
- Les vidéos viennent de `public/videos/` (export des animations du site : `npm run videos` à la racine) ; `posters/` contient l’image affichée avant la lecture.
- `theme.js` écrit la palette de couleurs dans le fichier produit.

Polices : Century Schoolbook (titres) et Century Gothic (texte), fournies avec Microsoft Office.
