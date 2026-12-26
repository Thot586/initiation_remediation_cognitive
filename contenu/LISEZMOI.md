# Modifier le contenu du module

Tout le texte du module est ici, en Markdown : du texte brut avec quelques signes de mise en forme. Un simple éditeur de texte suffit pour le relire ou le corriger. Le site est reconstruit avec `npm run build`. Pendant le travail, `npm run dev` affiche les changements à chaque enregistrement.

```
contenu/
  chapitres/
    01-de-l-asile-a-la-cite/
      1-avant.md      objectifs et quiz d’amorçage
      2-cours.md      l’essentiel, puis les sections repliables
      3-exercer.md    activités, cas, réflexions
      4-verifier.md   quiz de fin et fiche « À retenir »
      5-sources.md    références du chapitre
    …
  pages/              accueil, positionnement, bilan, évaluation finale, révisions, progrès, glossaire, bibliographie, pédagogie
```

Le numéro au début du nom de dossier donne le numéro du chapitre. Le reste du nom est libre. Le titre, la durée et la forme du jeton de chaque chapitre sont dans `src/data/chapters.ts`.

`npm run check` vérifie tout le contenu : syntaxe, références, sigles, quiz, schémas, animations et liens. Chaque erreur est donnée avec le fichier et la ligne.

## Le texte

| Pour obtenir | On écrit |
| --- | --- |
| un intertitre | `## Titre` (ou `###`, `####`) |
| du gras, de l’italique | `**gras**`, `*italique*` |
| une liste | `- élément` ou `1. élément` |
| un retour à la ligne dans un paragraphe | une barre oblique inversée `\` en fin de ligne |
| un exposant (5ᵉ) | `5:sup[e]` |
| un lien vers une autre page du module | `[texte](ch3-cours)`, `[texte](revisions)` |
| un lien externe | `[texte](https://…)` |
| un appel de référence | `[@leamy2011]`, ou `[@leamy2011; @slade2009]` pour plusieurs |
| un sigle expliqué au survol | `:sigle[PSI]`, ou `:sigle[texte affiché]{k=PSI}` |
| un repère de niveau de preuve | `:preuve[Preuves solides]{niveau=fort}` (fort, moyen, faible) |

Les espaces fines avant `; : ! ?` et dans les guillemets « » sont ajoutées automatiquement, de même que l’apostrophe typographique. Tapez des espaces ordinaires.

Les identifiants des références sont ceux de `src/data/refs.ts`, ceux des sigles ceux de `src/data/glossary.ts`. Une référence citée est numérotée automatiquement, dans l’ordre de première citation du chapitre.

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
| `:::essentiel` | encadré « L’essentiel » en tête du cours (une liste) |
| `:::a-retenir` | fiche « À retenir » (une liste, copiable) |
| `:::objectifs` | objectifs du chapitre (une liste) |
| `:::accordeon[Titre]{#id sous-titre="…"}` | section repliable ; ajouter `ouvert` pour l’ouvrir d’emblée |
| `:::idee-recue[L’idée reçue]` | idée reçue, puis sa réfutation dans le bloc |
| `:::encadre[Titre]{ton=attention}` | encadré ; `ton=info` (par défaut), `attention` ou `ok` |
| `:::definitions` | liste de définitions : chaque puce commence par le terme en gras |
| `:::etapes` | étapes numérotées : `1. **Titre** : description` |
| `:::dire-autrement` | formulations : `- « à éviter » → « à dire »` |
| `:::cas[Mme L., 34 ans]{jeton="carré rouge" fictif}` | vignette clinique |
| `:::deux-colonnes` | deux colonnes séparées par une ligne `---` |
| `:::voir-plus[Voir les autres limites]` | suite masquée, dévoilée au clic |
| `:::reflexion{#identifiant titre="À vous"}` | question de réflexion ; après une ligne `---`, la réponse proposée |
| `:::petit` | paragraphe en petits caractères |
| `:::note-sources` | note en tête de la page Sources |
| `::::frise{groupe=frise}` | frise : des `:::accordeon[…]{date=1838 filtres=fr}` |
| `::::outils{groupe=tools}` | fiches outils : des `:::outil[Nom]{jeton="rond bleu" filtres="…" besoin="…"}`, rangées ou non dans des `:::famille[Titre]{sous-titre="…"}` |
| `:::filtres[Libellé]{groupe=…}` | puces de filtre : `- valeur : Libellé` |

Jetons : une forme (`rond`, `carré`, `triangle`, `losange`, `étoile`, `hexagone`) puis une couleur (`bleu`, `jaune`, `rouge`, `vert`, `violet`).

## Les illustrations

| Pour insérer | On écrit |
| --- | --- |
| un schéma, avec sa légende | `:::figure{#identifiant}` puis la légende sur une ligne, puis `:::` |
| un schéma sans légende | `::figure{#identifiant}` |
| une animation, avec sa légende | `:::animation{#identifiant}` puis la légende, puis `:::` |

Les schémas sont dans `src/illustrations/schemas/`, les animations dans `src/illustrations/animations/`. Chaque animation est une suite d’étapes. Le titre et le sous-titre de chaque étape sont écrits en tête de son fichier : on peut les corriger directement. `npm run videos` exporte chaque animation en vidéo MP4 (dossier `public/videos/`), proposée au téléchargement sous le lecteur.

## Les éléments interactifs

| Élément | On écrit |
| --- | --- |
| un quiz | `::quiz{#ch3-pre}` (les questions sont dans `src/data/questions/`) |
| une activité | `::activite{#ch3-act-1}` |
| un cas à embranchements | `::cas-interactif{#identifiant}` (`src/data/scenarios.ts`) |
| un outil interactif | `::outil-interactif{#effect}` (warmup, converter, effect, dice, erfcs, chooser) |
| l’auto-évaluation | `::auto-evaluation{moment=avant}` ou `moment=apres` |
| la liste des sources du chapitre | `::sources` |

Dans `5-sources.md`, l’en-tête `references-complementaires: [id1, id2]` ajoute des références non citées dans le texte.
