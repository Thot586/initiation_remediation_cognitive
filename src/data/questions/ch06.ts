// Chapitre 6 : le traitement au service du rétablissement.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    id: "pre-ch6-1",
    set: "pre",
    ch: "ch6",
    type: "tf",
    q: "Une réduction de dose qui retire chaque fois la même quantité en milligrammes a un effet régulier sur les récepteurs.",
    answer: 1,
    explain: "L’occupation des récepteurs suit une courbe hyperbolique : la même baisse en milligrammes change peu de chose aux fortes doses et beaucoup aux faibles doses.",
    ref: ["horowitz2021"]
  },
  {
    id: "pre-ch6-2",
    set: "pre",
    ch: "ch6",
    type: "single",
    q: "Lequel de ces médicaments ajoute une charge anticholinergique ?",
    options: ["Le trihexyphénidyle, correcteur des effets moteurs", "Le paracétamol", "La vitamine D", "Le fer, prescrit pour une anémie après une prise de sang"],
    answer: 0,
    explain: "Les correcteurs (trihexyphénidyle, tropatépine, bipéridène) sont fortement anticholinergiques ; leur charge s’ajoute à celle d’autres médicaments.",
    ref: ["joshi2021"]
  },
  {
    id: "pre-ch6-3",
    set: "pre",
    ch: "ch6",
    type: "tf",
    q: "Réduire un antipsychotique augmente le risque de rechute dans les mois qui suivent.",
    answer: 0,
    explain: "C’est un résultat constant des essais et des méta-analyses ; il doit être connu de la personne avant de décider.",
    ref: ["hojlund2021", "moncrieff2023"]
  },
  {
    id: "pre-ch6-4",
    set: "pre",
    ch: "ch6",
    type: "single",
    q: "Selon la HAS, à partir de quand propose-t-on une stratégie d’arrêt d’une benzodiazépine prise chaque jour ?",
    options: ["Après 30 jours de prise quotidienne", "Après un an seulement", "Uniquement si la personne le demande", "Après la première ordonnance renouvelée trois fois"],
    answer: 0,
    explain: "La HAS recommande de proposer une stratégie d’arrêt à toute personne traitée quotidiennement depuis plus de 30 jours.",
    ref: ["hasBzd2015"]
  },
  {
    id: "pre-ch6-5",
    set: "pre",
    ch: "ch6",
    type: "tf",
    q: "Avant une remédiation cognitive, il est utile de revoir les médicaments qui pèsent sur la cognition.",
    answer: 0,
    explain: "Les charges anticholinergique et benzodiazépinique peuvent aggraver les troubles ; la charge anticholinergique est aussi liée à des progrès moindres en entraînement cognitif. Les recommandations européennes conseillent de réduire les deux.",
    ref: ["vita2022", "vinogradov2009"]
  },
  {
    id: "post-ch6-1",
    set: "post",
    ch: "ch6",
    type: "single",
    q: "Selon Horowitz et ses collègues, à quoi correspond le retrait d’un quart de la dernière dose d’antipsychotique ?",
    options: [
      "À une baisse d’environ 5 points d’occupation des récepteurs D2",
      "À une baisse d’environ 25 points, soit un quart de l’occupation totale des récepteurs",
      "À l’arrêt de l’effet du médicament",
      "À une baisse sans effet mesurable"
    ],
    answer: 0,
    explain: "Un quart de la dernière dose correspond à environ 5 points d’occupation (la moitié, à environ 10 points), d’où des paliers réguliers.",
    ref: ["horowitz2021"]
  },
  {
    id: "post-ch6-2",
    set: "post",
    ch: "ch6",
    type: "single",
    q: "Pourquoi la dernière marche d’une réduction doit-elle être très petite ?",
    options: [
      "Parce qu’aux faibles doses, chaque milligramme retiré libère beaucoup de récepteurs",
      "Parce que la personne s’est habituée au goût du médicament",
      "Parce que les petits comprimés sont plus faciles à avaler et mieux acceptés par la personne",
      "Parce que la loi l’impose"
    ],
    answer: 0,
    explain: "Sur la partie raide de la courbe, une petite quantité représente une grande part de l’occupation : la dernière dose avant l’arrêt peut être d’un quarantième d’une dose thérapeutique.",
    ref: ["horowitz2021"]
  },
  {
    id: "post-ch6-3",
    set: "post",
    ch: "ch6",
    type: "multi",
    q: "Quelles charges médicamenteuses pèsent sur la cognition ?",
    options: [
      "Les correcteurs anticholinergiques",
      "Les benzodiazépines prises au long cours",
      "Une dose d’antipsychotique plus élevée que nécessaire",
      "La supplémentation en vitamine D"
    ],
    answer: [0, 1, 2],
    explain: "Les trois premières s’additionnent aux troubles liés à la maladie ; on peut souvent les alléger avant une remédiation cognitive.",
    ref: ["joshi2021", "kitajima2012", "takeuchi2013"]
  },
  {
    id: "post-ch6-4",
    set: "post",
    ch: "ch6",
    type: "single",
    stem: "Dans l’essai RADAR, 253 personnes vivant avec une psychose récurrente ont réduit progressivement leur antipsychotique ou l’ont maintenu, pendant deux ans.",
    q: "Quel résultat a été observé ?",
    options: [
      "Pas de différence de fonctionnement social, et davantage de rechutes sévères dans le groupe réduction",
      "Un meilleur fonctionnement social dans le groupe réduction, au prix de quelques rechutes supplémentaires sans gravité",
      "Autant de rechutes dans les deux groupes",
      "Une amélioration nette de la cognition dans le groupe réduction"
    ],
    answer: 0,
    explain: "Rechutes sévères : 25 % contre 13 %, sans gain de fonctionnement à deux ans.",
    ref: ["moncrieff2023"]
  },
  {
    id: "post-ch6-5",
    set: "post",
    ch: "ch6",
    type: "tf",
    q: "Après un premier épisode, des essais ont observé un meilleur fonctionnement à long terme dans le groupe qui avait réduit le traitement, malgré plus de rechutes au début.",
    answer: 0,
    explain: "Wunderink (suivi à 7 ans) et HAMLETT (4 ans) vont dans ce sens. Dans HAMLETT, ce résultat porte sur un critère secondaire (le fonctionnement évalué par les chercheurs) : le critère principal, évalué par la personne, n’a pas différé, et les doses étaient comparables après la première année.",
    ref: ["wunderink2013", "sommer2026"]
  },
  {
    id: "post-ch6-6",
    set: "post",
    ch: "ch6",
    type: "single",
    stem: "Pendant la réduction de sa benzodiazépine, une personne dort mal et se sent tendue depuis trois jours.",
    q: "Que recommande la HAS ?",
    options: [
      "Revenir au palier précédent, puis réduire plus lentement",
      "Arrêter tout de suite pour en finir",
      "Ajouter un autre somnifère",
      "Poursuivre la baisse au même rythme sans en parler à l’équipe"
    ],
    answer: 0,
    explain: "Des signes de sevrage invitent à ralentir : retour au palier antérieur, puis paliers plus longs.",
    ref: ["hasBzd2015"]
  },
  {
    id: "post-ch6-7",
    set: "post",
    ch: "ch6",
    type: "single",
    q: "Dans la décision partagée, que fait le professionnel ?",
    options: [
      "Il informe sur les options, les bénéfices, les risques et les incertitudes, puis délibère avec la personne",
      "Il laisse la personne décider seule, pour respecter pleinement son autonomie et éviter toute influence sur son choix",
      "Il choisit la meilleure option et l’explique",
      "Il demande l’avis de la famille avant celui de la personne"
    ],
    answer: 0,
    explain: "Échange d’informations dans les deux sens, délibération, décision acceptée d’un commun accord.",
    ref: ["hasDmp2013"]
  },
  {
    id: "post-ch6-8",
    set: "post",
    ch: "ch6",
    type: "single",
    q: "Pourquoi réduire un seul médicament à la fois ?",
    options: [
      "Pour savoir ce qui produit quel effet, bon ou mauvais",
      "Parce que la pharmacie ne délivre qu’un changement par mois",
      "Parce que les médicaments n’interagissent jamais",
      "Pour que la réduction dure plus longtemps"
    ],
    answer: 0,
    explain: "Si deux médicaments changent en même temps, on ne sait plus attribuer un mieux-être ou un symptôme.",
    ref: ["horowitz2021"]
  },
  {
    id: "ch6-act-1",
    set: "act",
    ch: "ch6",
    type: "single",
    q: "Une personne prend 4 mg d’un antipsychotique. Quel schéma suit le principe d’une décroissance hyperbolique ?",
    options: [
      "4 ; 3 ; 2,25 ; 1,7 ; 1,3 ; 1 ; 0,75 ; 0,55… mg, avec plusieurs mois entre chaque palier",
      "4 ; 3 ; 2 ; 1 ; 0 mg, un palier par mois",
      "4 mg, puis arrêt",
      "4 ; 2 ; 0 mg, un palier par semaine"
    ],
    keepOrder: true,
    answer: 0,
    explain: "Chaque palier retire un quart de la dose précédente : les marches deviennent de plus en plus petites. Le schéma linéaire (4, 3, 2, 1, 0) fait la plus grosse baisse d’occupation à la fin.",
    ref: ["horowitz2021"]
  },
  {
    id: "ch6-act-2",
    set: "act",
    ch: "ch6",
    type: "match",
    q: "Pour chaque situation, qu’évoque-t-on d’abord ?",
    pairs: [
      ["Insomnie et malaise trois jours après une baisse de benzodiazépine", "Sevrage probable"],
      ["Raideur et tremblement deux semaines après l’arrêt du correcteur", "Retour d’effets moteurs"],
      ["Méfiance et repli qui s’installent quatre mois après une baisse d’antipsychotique", "Signes précoces de rechute"],
      ["Moins de somnolence le matin un mois après l’arrêt du correcteur", "Bénéfice attendu"]
    ],
    explain: "Le sevrage commence le plus souvent dans les jours qui suivent une baisse ; les rechutes se regroupent plutôt dans les mois qui suivent. La distinction n’est pas toujours facile : les signes propres à chaque personne sont notés dans son plan.",
    ref: ["horowitz2021", "hasBzd2015"]
  },
  {
    id: "ch6-act-3",
    set: "act",
    ch: "ch6",
    type: "match",
    q: "Qui peut faire quoi dans une réduction de traitement ?",
    pairs: [
      ["Pharmacien", "Proposer une forme buvable pour les petites doses"],
      ["Infirmier", "Repérer la somnolence et les signes précoces au quotidien"],
      ["Neuropsychologue", "Évaluer la cognition avant et après la modification"],
      ["Pair-aidant", "Partager son expérience d’une réduction"]
    ],
    explain: "Chaque métier contribue ; la décision se prend avec la personne et le psychiatre, dans un plan écrit.",
    ref: ["hasDmp2013"]
  },
  {
    id: "bilan-ch6-1",
    set: "bilan",
    ch: "ch6",
    type: "single",
    stem: "Mme L. se dit « dans le brouillard » le matin et veut reprendre un emploi. Elle prend un antipsychotique, un correcteur anticholinergique depuis trois ans et une benzodiazépine le soir.",
    q: "Quelle proposition est la plus cohérente avec une posture orientée rétablissement ?",
    options: [
      "Explorer avec elle ce que chaque médicament apporte et coûte, puis réduire d’abord le correcteur",
      "Arrêter les trois médicaments pour vérifier s’ils sont utiles",
      "Commencer tout de suite la remédiation cognitive sans toucher au traitement, puis réévaluer l’ensemble dans un an",
      "Ajouter un stimulant le matin"
    ],
    answer: 0,
    explain: "Décision partagée, un médicament à la fois, en commençant par la charge la plus facile à alléger et la plus liée à sa plainte.",
    ref: ["hasDmp2013", "desmarais2014"]
  },
  {
    id: "final-ch6-1",
    set: "final",
    ch: "ch6",
    type: "single",
    q: "Quelle affirmation résume le mieux la décroissance hyperbolique ?",
    options: [
      "Des réductions proportionnelles à la dose en cours, de plus en plus petites et espacées",
      "Des réductions de même taille en milligrammes, chaque mois, jusqu’à l’arrêt complet du traitement",
      "Une baisse rapide au début puis un arrêt brutal",
      "Une alternance de baisses et de hausses"
    ],
    answer: 0,
    explain: "Le principe suit la courbe d’occupation des récepteurs ; il est repris par le NICE pour les benzodiazépines et les hypnotiques.",
    ref: ["horowitz2021", "nice2022"]
  },
  {
    id: "final-ch6-2",
    set: "final",
    ch: "ch6",
    type: "tf",
    q: "Une charge anticholinergique élevée est associée à un moindre bénéfice de l’entraînement cognitif.",
    answer: 0,
    explain: "Dans un petit essai, l’activité anticholinergique mesurée dans le sang expliquait à elle seule 20 % des différences de gain cognitif après entraînement.",
    ref: ["vinogradov2009"]
  }
];
