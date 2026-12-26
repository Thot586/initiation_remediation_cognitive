# Modifier le contenu du cours

Tout le texte du cours est dans ce dossier. Un éditeur de texte suffit pour le corriger. Après une modification, lancez `npm run check` : il vérifie tout et donne chaque erreur avec le fichier concerné.

```
contenu/
  accueil.json          la page d’accueil : titre, sujets, ordre des chapitres
  outils.json           les outils d’évaluation et de soin, et leurs droits (page Madagascar)
  chapitres/
    08-principes-de-la-rc/
      plan.json         la question du chapitre, la phrase clé, les 4 points, le titre et le résumé des fiches
      1-avant.md        objectifs et quiz de départ
      2-cours.md        l’essentiel en phrases complètes, puis le texte de chaque fiche
      3-exercer.md      activités, cas, réflexions
      4-verifier.md     quiz de fin et « À retenir »
      5-sources.md      références du chapitre
    …
  donnees/              questions, références, sigles, cartes de révision, cas, programmes
  adaptations/          les versions adaptées des fiches, par pays
  pages/                accueil, positionnement, bilan, évaluation finale, révisions, progrès, glossaire, bibliographie, pédagogie
```

Le numéro au début du dossier d’un chapitre donne son numéro.

## Les identifiants

Chaque fiche, question ou référence a un identifiant, par exemple `ch8-transfert`. Il ne change jamais : le plan, les adaptations et la progression des visiteurs s’en servent. On change le texte, pas l’identifiant.

## Changer une fiche

Le texte d’une fiche est dans `2-cours.md`, dans un bloc qui porte son identifiant :

```
::::accordeon[Le transfert]{#ch8-transfert sous-titre="…"}
Texte de la fiche.
::::
```

Modifiez le texte entre la première et la dernière ligne. Si la fiche a une adaptation, le site signalera que l’original a changé.

## Changer un titre, un résumé ou une question

Ils sont dans le `plan.json` du chapitre :

| Ligne | Ce qu’elle affiche |
| --- | --- |
| `question` | le grand titre de la page |
| `cle` | la phrase à retenir, en haut |
| `points` | les 4 points de l’essentiel |
| `groupes` | les groupes de fiches, dans l’ordre |
| `titre` et `resume` d’une fiche | ce que l’on voit avant « En savoir plus » |
| `visible: true` | la fiche s’affiche en entier, sans clic (réservé à la sécurité) |

Chaque fiche du cours doit être placée une fois, et une seule, dans un groupe. La fiche `@outils` réunit les familles d’outils du chapitre 4.

Pour une nouvelle fiche : ajoutez son bloc dans `2-cours.md` avec un identifiant neuf, puis placez-la dans `plan.json`.

## Changer une question de quiz

Les questions sont dans `donnees/questions/` : un fichier par chapitre, et `evaluation.json` pour le positionnement, le bilan et l’évaluation finale.

| Type | Ce que l’on écrit |
| --- | --- |
| `single` | `options`, et `answer` : le rang de la bonne réponse (le premier vaut 0) |
| `multi` | `options`, et `answer` : la liste des rangs |
| `tf` | `answer` : 0 pour vrai, 1 pour faux |
| `order` | `items`, dans le bon ordre |
| `match` | `pairs` : la liste des paires |

`explain` est l’explication affichée après la réponse. `ref` cite des références de `donnees/refs.json`.

Les autres fichiers de `donnees/` se modifient de la même façon : on change le texte entre guillemets, on garde les noms des champs et les identifiants.

## Adapter une fiche pour Madagascar

On ne modifie pas le texte d’origine. On ajoute un fichier dans `adaptations/madagascar/`. Le modèle et la marche à suivre sont dans `adaptations/madagascar/LISEZMOI.md`.

## Les outils et leurs droits

`outils.json` ne contient que des informations publiques : jamais de nom de contact, de courriel ni de note interne.

| Ligne | Valeurs |
| --- | --- |
| `droits` | `libre`, `a-obtenir`, `accordes`, `non-disponible` |
| `condition` | une phrase, obligatoire si l’outil est libre |
| `etatMadagascar` | `a-traduire`, `a-adapter`, `adapte` ou `null` (pas encore examiné) |
| `fiche` | l’identifiant de l’endroit où le cours parle de l’outil |

Un outil passe à `libre` ou `accordes` seulement avec une preuve écrite.

## Écrire le texte

Phrases courtes, faits concrets, chiffres en chiffres. Pas de tiret cadratin.

| Pour obtenir | On écrit |
| --- | --- |
| un intertitre | `## Titre` (ou `###`, `####`) |
| du gras, de l’italique | `**gras**`, `*italique*` |
| une liste | `- élément` ou `1. élément` |
| un retour à la ligne dans un paragraphe | une barre oblique inversée `\` en fin de ligne |
| un exposant (5ᵉ) | `5:sup[e]` |
| un lien vers une autre page du cours | `[texte](ch3-cours)`, `[texte](revisions)` |
| un lien externe | `[texte](https://…)` |
| un appel de référence | `[@leamy2011]`, ou `[@leamy2011; @slade2009]` pour plusieurs |
| un sigle expliqué au clic | `:sigle[PSI]`, ou `:sigle[texte affiché]{k=PSI}` |
| un repère de niveau de preuve | `:preuve[Preuves solides]{niveau=fort}` (fort, moyen, faible) |

Les espaces avant `; : ! ?` et dans les guillemets « » sont ajoutées toutes seules, ainsi que l’apostrophe typographique. Tapez des espaces ordinaires.

Les références sont dans `donnees/refs.json`, les sigles dans `donnees/glossary.json`. Les références citées sont numérotées dans l’ordre de première citation du chapitre.

## Les tableaux

```
| Volet | Qui ? | Ce que l’on cherche |
| --- | --- | --- |
| Clinique | Psychiatre, psychologue | Symptômes, traitements |
```

Sur téléphone, chaque ligne s’affiche en fiche, avec le titre de la colonne devant chaque valeur.

## Les blocs

Un bloc commence par `:::nom` et se termine par `:::`. Le texte entre crochets est le titre, les réglages sont entre accolades. Un bloc qui en contient un autre prend un deux-points de plus (`::::`).

| Bloc | Usage |
| --- | --- |
| `:::essentiel` | l’essentiel en phrases complètes (une liste) |
| `:::a-retenir` | fiche « À retenir » (une liste, copiable) |
| `:::objectifs` | objectifs du chapitre (une liste) |
| `:::accordeon[Titre]{#id sous-titre="…"}` | dans le cours, une fiche ; dans une page, une section repliable |
| `:::idee-recue[L’idée reçue]` | idée reçue, puis sa réfutation dans le bloc |
| `:::encadre[Titre]{ton=attention}` | encadré ; `ton=info` (par défaut), `attention` ou `ok` |
| `:::definitions` | liste de définitions : chaque puce commence par le terme en gras |
| `:::etapes` | étapes numérotées : `1. **Titre** : description` |
| `:::dire-autrement` | formulations : `- « à éviter » → « à dire »` |
| `:::cas[Mme L., 34 ans]{fictif}` | situation clinique |
| `:::deux-colonnes` | deux colonnes séparées par une ligne `---` |
| `:::voir-plus[Voir les autres limites]` | suite masquée, montrée au clic |
| `:::reflexion{#identifiant titre="À vous"}` | question de réflexion ; après une ligne `---`, la réponse proposée |
| `:::petit` | paragraphe en petits caractères |
| `:::note-sources` | note en tête des sources |
| `::::frise{groupe=frise}` | frise : des `:::accordeon[…]{date=1838 filtres=fr}` |
| `::::outils{groupe=tools}` | les outils : des `:::outil[Nom]{#ch4-nom filtres="…" besoin="…"}`, rangés ou non dans des `:::famille[Titre]{sous-titre="…"}` |
| `:::filtres[Libellé]{groupe=…}` | choix de filtre : `- valeur : Libellé` |

## Les illustrations

| Pour insérer | On écrit |
| --- | --- |
| un schéma, avec sa légende | `:::figure{#identifiant}` puis la légende sur une ligne, puis `:::` |
| un schéma sans légende | `::figure{#identifiant}` |
| une animation, avec sa légende | `:::animation{#identifiant}` puis la légende, puis `:::` |

Les schémas sont dans `src/illustrations/schemas/`, les animations dans `src/illustrations/animations/`. Le titre et le sous-titre de chaque étape d’une animation sont en tête de son fichier.

## Les éléments interactifs

| Élément | On écrit |
| --- | --- |
| un quiz | `::quiz{#ch3-pre}` |
| une activité | `::activite{#ch3-act-1}` |
| un cas à choix | `::cas-interactif{#identifiant}` (`donnees/scenarios.json`) |
| un outil interactif | `::outil-interactif{#effect}` (warmup, converter, effect, dice, erfcs, chooser) |
| l’auto-évaluation | `::auto-evaluation{moment=avant}` ou `moment=apres` |
| la liste des sources du chapitre | `::sources` |

Dans `5-sources.md`, l’en-tête `references-complementaires: [id1, id2]` ajoute des références non citées dans le texte.
