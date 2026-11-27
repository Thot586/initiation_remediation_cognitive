// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch7-1",
    "set": "pre",
    "ch": "ch7",
    "type": "single",
    "q": "Quelle proportion des personnes vivant avec une schizophrénie présente des troubles cognitifs ?",
    "options": [
      "Environ quatre sur cinq",
      "Environ une sur dix",
      "Aucune : ce sont des effets des médicaments",
      "Seulement les personnes âgées"
    ],
    "answer": 0,
    "explain": "Les troubles cognitifs sont très fréquents, présents dès le début de la maladie, mais avec une grande variabilité individuelle.",
    "ref": [
      "franckSM2018"
    ]
  },
  {
    "id": "pre-ch7-2",
    "set": "pre",
    "ch": "ch7",
    "type": "tf",
    "q": "Les troubles cognitifs sont déjà présents lors d’un premier épisode psychotique.",
    "answer": 0,
    "explain": "Une méta-analyse retrouve des difficultés d’ampleur moyenne à forte dès le premier épisode.",
    "ref": [
      "mesholam2009"
    ]
  },
  {
    "id": "pre-ch7-3",
    "set": "pre",
    "ch": "ch7",
    "type": "multi",
    "q": "Lesquelles de ces capacités relèvent de la cognition sociale ?",
    "options": [
      "Reconnaître une émotion sur un visage",
      "Comprendre l’intention d’une autre personne",
      "Expliquer pourquoi quelqu’un agit comme il le fait",
      "Retenir une liste de courses",
      "Calculer rapidement une somme"
    ],
    "answer": [
      0,
      1,
      2
    ],
    "explain": "Émotions, théorie de l’esprit et style attributionnel relèvent de la cognition sociale ; mémoire et calcul relèvent de la neurocognition.",
    "ref": [
      "pinkham2014"
    ]
  },
  {
    "id": "pre-ch7-4",
    "set": "pre",
    "ch": "ch7",
    "type": "single",
    "q": "Quel facteur médicamenteux est associé à de moins bonnes performances cognitives ?",
    "options": [
      "Une charge anticholinergique élevée",
      "Une supplémentation en vitamine D",
      "L’arrêt du tabac",
      "Une activité physique régulière"
    ],
    "answer": 0,
    "explain": "La charge anticholinergique est associée à des troubles cognitifs plus marqués ; la réduire est recommandé.",
    "ref": [
      "joshi2021",
      "vita2022"
    ]
  },
  {
    "id": "post-ch7-1",
    "set": "post",
    "ch": "ch7",
    "type": "match",
    "q": "Associez chaque difficulté à la fonction principalement en cause.",
    "pairs": [
      [
        "Perd le fil d’un film au bout de dix minutes",
        "Attention soutenue"
      ],
      [
        "Oublie le code reçu par SMS entre la lecture et la saisie",
        "Mémoire de travail"
      ],
      [
        "Ne sait pas par où commencer pour ranger son appartement",
        "Planification"
      ],
      [
        "Pense que des inconnus rient de lui dans le bus",
        "Style attributionnel"
      ],
      [
        "Ne comprend pas l’ironie d’un collègue",
        "Théorie de l’esprit"
      ]
    ],
    "explain": "Relier une difficulté concrète à une fonction aide à choisir la cible de la remédiation, à confirmer par le bilan."
  },
  {
    "id": "post-ch7-2",
    "set": "post",
    "ch": "ch7",
    "type": "single",
    "q": "Quelle est l’ampleur moyenne des troubles cognitifs dans la schizophrénie par rapport à la population générale ?",
    "options": [
      "Environ un écart-type sous la moyenne, avec une grande variabilité",
      "Environ cinq écarts-types sous la moyenne",
      "Aucune différence",
      "Un dixième d’écart-type"
    ],
    "answer": 0,
    "explain": "C’est l’ordre de grandeur retrouvé par les méta-analyses, avec les écarts les plus nets pour la mémoire verbale.",
    "ref": [
      "heinrichs1998"
    ]
  },
  {
    "id": "post-ch7-3",
    "set": "post",
    "ch": "ch7",
    "type": "tf",
    "q": "Toutes les personnes vivant avec une schizophrénie ont des performances cognitives inférieures à la norme.",
    "answer": 1,
    "explain": "Une partie des personnes a des performances dans la norme : d’où l’intérêt d’un bilan individuel plutôt que de présupposer un déficit.",
    "ref": [
      "palmer1997"
    ]
  },
  {
    "id": "post-ch7-4",
    "set": "post",
    "ch": "ch7",
    "type": "single",
    "q": "Qu’ont montré les travaux de Green dès 1996 ?",
    "options": [
      "Les troubles neurocognitifs sont liés au fonctionnement quotidien, davantage que les symptômes positifs",
      "Les hallucinations sont le meilleur prédicteur du retour à l’emploi",
      "La cognition n’a pas de lien avec le fonctionnement",
      "Les antipsychotiques normalisent la mémoire"
    ],
    "answer": 0,
    "explain": "C’est l’un des fondements de la remédiation cognitive : agir sur la cognition pour agir sur le fonctionnement.",
    "ref": [
      "green1996",
      "green2000"
    ]
  },
  {
    "id": "post-ch7-5",
    "set": "post",
    "ch": "ch7",
    "type": "multi",
    "q": "Que recommande l’EPA pour limiter l’impact des troubles cognitifs ?",
    "options": [
      "Réduire la charge anticholinergique",
      "Limiter les benzodiazépines",
      "Proposer remédiation cognitive et activité physique",
      "Augmenter les doses d’antipsychotiques",
      "Ajouter systématiquement un psychostimulant"
    ],
    "answer": [
      0,
      1,
      2
    ],
    "explain": "Optimiser le traitement, proposer la remédiation cognitive et l’exercice physique : trois leviers complémentaires.",
    "ref": [
      "vita2022"
    ]
  },
  {
    "id": "post-ch7-6",
    "set": "post",
    "ch": "ch7",
    "type": "single",
    "stem": "M. P. dit n’avoir « aucun problème de mémoire ». Son infirmière remarque qu’il oublie la moitié de ses rendez-vous et répète souvent les mêmes questions.",
    "q": "Que conclure ?",
    "options": [
      "La plainte reflète mal les difficultés : une évaluation objective et fonctionnelle est utile",
      "Il n’a pas de trouble puisqu’il n’en parle pas",
      "Il ment pour éviter les soins",
      "Il faut augmenter son traitement"
    ],
    "answer": 0,
    "explain": "La plainte cognitive est peu liée aux performances. Les observations concrètes et le bilan sont indispensables.",
    "ref": [
      "epaAssess2022"
    ]
  },
  {
    "id": "ch7-act-1",
    "set": "act",
    "ch": "ch7",
    "type": "match",
    "q": "Associez chaque situation à la fonction principalement en cause.",
    "pairs": [
      [
        "Met très longtemps à remplir un formulaire simple",
        "Vitesse de traitement"
      ],
      [
        "Ne retient pas le prénom de ses nouveaux collègues",
        "Mémoire épisodique"
      ],
      [
        "Continue d’appliquer une consigne qui a changé",
        "Flexibilité"
      ],
      [
        "Ne voit pas qu’une amie est triste",
        "Reconnaissance des émotions"
      ]
    ],
    "explain": "Ces exemples sont des hypothèses : le bilan et l’ERF permettent de les confirmer."
  },
  {
    "id": "ch7-act-2",
    "set": "act",
    "ch": "ch7",
    "type": "single",
    "q": "Une personne vivant avec un trouble bipolaire, en dehors de tout épisode, se plaint de difficultés de concentration au travail. Que lui dire ?",
    "options": [
      "Des difficultés cognitives persistent souvent en dehors des épisodes : elles méritent une évaluation",
      "C’est impossible en dehors d’un épisode",
      "C’est forcément un effet de son traitement",
      "Il faut attendre le prochain épisode pour évaluer"
    ],
    "answer": 0,
    "explain": "Les troubles cognitifs persistent souvent en période d’euthymie et peuvent gêner le travail ; une remédiation fonctionnelle existe.",
    "ref": [
      "bourne2013",
      "torrent2013"
    ]
  }
];
