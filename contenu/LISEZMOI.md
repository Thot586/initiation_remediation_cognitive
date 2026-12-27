# Modifier le contenu du cours

Tout le texte du cours est dans ce dossier. Un éditeur de texte suffit pour le corriger. Après une modification, lancez `npm run check` : il vérifie tout et donne chaque erreur avec le fichier concerné.

```
contenu/
  accueil.json          la page d’accueil : titre, sujets, ordre des chapitres
  madagascar.json       ce qui est à traduire et à adapter à Madagascar (non affiché par le cours)
  outils.json           les outils d’évaluation et de soin, et leurs droits (non affichés par le cours)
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
  pages/                accueil, positionnement, bilan, évaluation finale, révisions, progrès, glossaire, bibliographie, pédagogie,
                        et madagascar (un renvoi vers l’espace professionnel)
```

Le numéro au début du dossier d’un chapitre donne son numéro.

## Les identifiants

Chaque fiche, question ou référence a un identifiant, par exemple `ch8-transfert`. Il ne change jamais : le plan, les versions de Madagascar et la progression des visiteurs s’en servent. On change le texte, pas l’identifiant.

## Changer une fiche

Le texte d’une fiche est dans `2-cours.md`, dans un bloc qui porte son identifiant :

```
::::accordeon[Le transfert]{#ch8-transfert sous-titre="…"}
Texte de la fiche.
::::
```

Modifiez le texte entre la première et la dernière ligne. Si un texte changé avait une version de Madagascar, le site affiche le nouveau texte d’origine et dit que l’original a changé.

## Les fichiers en `.json`

Ces fichiers rangent chaque texte sous un nom. On change le texte entre guillemets. On garde les noms, les virgules, les crochets et les accolades. `npm run check` signale une erreur.

### `plan.json` : la page d’un chapitre

| Nom | Ce qu’il affiche |
| --- | --- |
| `nom` | le nom court du chapitre (accueil, menu, recherche) |
| `question` | le grand titre de la page |
| `accroche` | la phrase sous le nom du chapitre, à l’accueil |
| `piece` | l’image du chapitre : un nom de fichier de `public/pieces/`, sans `.webp` |
| `cle` | la phrase à retenir, en haut |
| `points` | les 4 points de l’essentiel : un `terme` et son `texte` |
| `groupes` | les groupes de fiches, dans l’ordre : un `titre` et ses `fiches` |
| `id` d’une fiche | son identifiant dans `2-cours.md` |
| `titre` et `resume` d’une fiche | ce que l’on voit avant « En savoir plus » |
| `scene` d’une fiche | facultatif : une image peinte, avec son nom de fichier `image` (dans `public/scenes/`), sa `description` pour les lecteurs d’écran et sa `legende` |
| `visible: true` | la fiche s’affiche en entier, sans clic (réservé à la sécurité) |

Chaque fiche du cours doit être placée une fois, et une seule, dans un groupe. La fiche `@outils` réunit les familles d’outils du chapitre 4.

Pour une nouvelle fiche : ajoutez son bloc dans `2-cours.md` avec un identifiant neuf, puis placez-la dans `plan.json`.

### `accueil.json` : la page d’accueil

| Nom | Ce qu’il affiche |
| --- | --- |
| `titre` | le grand titre |
| `chapo` | la phrase sous le titre |
| `sujets` | les 2 parties du cours. Chacune a un `id` (ne pas changer), un `titre`, parfois une phrase `intro`, et des `groupes` |
| `groupes` d’un sujet | un `titre` et la liste des `chapitres`, dans l’ordre (`ch1` à `ch12`) |
| `pratique` | la partie « S’exercer » : un `titre` et des `groupes` de `liens` |
| `nom` et `texte` d’un lien | le nom du lien et la phrase qui l’explique |
| `vers` d’un lien | la page ouverte (`revisions`), ou un endroit d’un chapitre (`ch2#cas-thomas`) |
| `duree` d’un lien | la durée, facultative |
| `madagascar` | la partie « À Madagascar » : un `titre`, un `texte`, et le texte du `lien` vers l’espace professionnel |

## L’espace professionnel

Une partie du cours est réservée aux comptes du portail, à l’adresse `espace.fenohasina.fr/professionnels/` : les outils à adapter à Madagascar, et les chiffres qui disent comment baisser une dose. Ces chiffres ne s’écrivent pas dans ce dossier. `tools/functest.py` les cherche dans le site construit.

Pour renvoyer à l’espace professionnel : `[espace professionnel](espace-professionnel)`. L’adresse est écrite dans `markdown/adresses.mjs`.

`pages/madagascar.md` garde l’ancienne adresse `madagascar.html`. Elle n’est ni dans les menus ni dans la recherche (`recherche: non`).

### `madagascar.json` : ce qui est à adapter

Le cours ne l’affiche pas. `tools/adaptations/originaux.mjs` en tire les lignes pour l’atelier du portail.

| Nom | Ce qu’il contient |
| --- | --- |
| `titre`, `chapo` | un titre et une phrase d’introduction |
| `etats` | le nom de chaque état : `a-traduire`, `a-adapter`, `adapte` |
| `groupes` | les lignes, par groupe : un `titre` et des `lignes` |
| `id` d’une ligne | son identifiant (ne pas changer) |
| `nom`, `texte` d’une ligne | ce qui est à traduire ou à adapter |
| `etat` d’une ligne | `a-traduire` ou `a-adapter` |
| `droits` d’une ligne | une phrase libre, par exemple « À demander » |
| `fiche` d’une ligne | l’identifiant de la fiche du cours qui en parle |
| `outils` d’une ligne | les identifiants des outils concernés, pris dans `outils.json` |
| `exemple` | l’exemple à 2 versions : `titre`, `ligne` (l’`id` d’une ligne), `origine` (`titre`, `texte`), `adaptee` (`titre`, `attente` tant que la version n’existe pas, `lien`), `note` |
| `tests` | l’encadré sur les tests : `titre`, `texte` |
| `outils` | la liste des outils : son `titre` (`{n}` est remplacé par le nombre), le `nom` et le `sens` de chaque sorte de `droits`, le nom de chaque `types` |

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

Aucun fichier de ce dossier ne contient de version adaptée. Les collègues les écrivent dans l’atelier du portail, à l’adresse `espace.fenohasina.fr/adaptations/`. Un collègue écrit, un autre relit et met en ligne. Le cours lit ensuite les versions en ligne : il n’est pas reconstruit.

L’atelier montre les textes d’origine. Le cours les lui donne dans un fichier, à refaire après chaque changement d’une fiche ou de `madagascar.json` :

```
node tools/adaptations/originaux.mjs originaux.json
```

Copiez ce fichier dans le portail, à `adaptations/originaux.json`.

Une version ne garde que les textes changés : un paragraphe, un élément de liste, une case de tableau ou un titre. Chaque texte est reconnu par son contenu. Si le texte d’origine change, sa version ne s’applique plus : le site affiche le nouveau texte d’origine. Les autres textes de la fiche restent adaptés.

Les schémas, les animations, les quiz et les références restent ceux du cours. Les références se lisent dans la version d’origine.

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
| un lien vers l’espace professionnel | `[texte](espace-professionnel)` |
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
| `:::voir-plus[Voir en tableau]` | un tableau qui répète un schéma, montré au clic |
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
| un cas à choix | `::cas-interactif{#identifiant}` (`donnees/scenarios.json`), avec s’il le faut une `scene` peinte, comme une fiche, montrée à la 1re étape |
| un outil interactif | `::outil-interactif{#effect}` (warmup, converter, effect, dice, erfcs, chooser) |
| l’auto-évaluation | `::auto-evaluation{moment=avant}` ou `moment=apres` |
| la liste des sources du chapitre | `::sources` |

Dans `5-sources.md`, l’en-tête `references-complementaires: [id1, id2]` ajoute des références non citées dans le texte.

`::sources` affiche les références, puis le titre « Pour aller plus loin ». Ne l’écrivez pas dans `5-sources.md` : les liens ajoutés après `::sources` suivent sous ce titre.
