# Diaporama de l’oral

`Initiation_remediation_cognitive.pptx` est la trame de la présentation orale : une demi-journée, en deux parties. Le site garde la version détaillée ; le diaporama en reprend le plan, en plus court.

| Section | Contenu |
|---|---|
| Ouverture | titre, plan de la présentation |
| Introduction | définitions et enjeux, les quatre dimensions du rétablissement |
| Partie I. La réhabilitation psychosociale | histoire de l’offre de soins, postures orientées rétablissement, parcours et outils, traitement au service du rétablissement (charges cognitives, réduction hyperbolique, benzodiazépines et correcteurs) |
| Partie II. La remédiation cognitive | cognition et fonctionnement, principes, indications et programmes, étapes et évaluation (recueil des plaintes, ERF, ERF-CS), efficacité et limites |
| Conclusion | le parcours de Mme L., références |

Chaque partie suit la même trame : vrai ou faux, cas de Mme L. en trois temps, objectifs, chapitres avec rappel du plan, mise en pratique faisable en salle, idées à retenir, quiz de huit questions (réponses sur des diapositives séparées), synthèse avec un travail personnel. Les notes de l’orateur portent les réponses attendues et les sources. Mme L. est un cas fictif.

Tous les schémas sont dessinés directement dans PowerPoint (formes, tableaux, graphique natif), avec un texte assez grand pour rester lisible sur un téléphone, et restent modifiables. Les vidéos qui déroulent certains schémas pas à pas sont sur le site.

## Modifier et reconstruire

Prérequis : Node.js 20 ou plus récent.

```bash
cd diaporama
npm install
npm run build        # réécrit Initiation_remediation_cognitive.pptx
```

- Tout le contenu est dans `build_deck.js` : thème, gabarits, outils de dessin, puis une diapositive par bloc, dans l’ordre de la présentation.
- `logos/` : logos du centre ressource de réhabilitation psychosociale et de l’association Psy-Kôzy Madagascar, sur la première et la dernière diapositive.
- `theme.js` écrit la palette de couleurs dans le fichier produit.

Polices : Century Schoolbook (titres) et Century Gothic (texte), fournies avec Microsoft Office.
