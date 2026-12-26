# Adapter une fiche pour Madagascar

Une adaptation est un fichier de ce dossier. Son nom est l’identifiant de la fiche : `ch8-transfert.md` adapte la fiche `ch8-transfert`. Les cartes d’outils du chapitre 4 ont aussi un identifiant : `ch4-psychoeducation.md`.

On trouve l’identifiant d’une fiche dans le cours, après le titre : `:::accordeon[Le transfert]{#ch8-transfert …}`.

## Le modèle à copier

```
---
langue: fr-MG
auteur: Prénom et nom de la personne qui adapte
relecteur: Prénom et nom de la personne qui relit
date: 2027-01-15
etat: brouillon
empreinte: 0000000000000000
---

Le texte adapté de la fiche, en Markdown, avec les mêmes blocs que le cours.
```

## Les lignes de l’en-tête

| Ligne | Ce que l’on écrit |
| --- | --- |
| `langue` | le code de la langue : `fr-MG` pour le français de Madagascar, `mg` pour le malgache |
| `auteur` | la personne qui a écrit l’adaptation |
| `relecteur` | la personne qui a relu (ligne facultative) |
| `date` | la date, au format année-mois-jour |
| `etat` | `brouillon`, `a-relire` ou `publiee` |
| `empreinte` | la marque du texte d’origine au moment où l’on adapte |

Seules les adaptations `publiee` apparaissent sur le site.

## L’empreinte

Elle se demande avec cette commande, en remplaçant l’identifiant :

```
node tools/check/empreinte.mjs ch8-transfert
```

Si le texte d’origine change plus tard, l’empreinte ne correspond plus. Le site affiche alors « L’original a changé depuis » à côté de l’adaptation. Relisez l’adaptation, corrigez-la si besoin, puis recopiez la nouvelle empreinte.

## Vérifier

`npm run check` signale un en-tête incomplet, un identifiant inconnu ou une erreur de mise en forme.
