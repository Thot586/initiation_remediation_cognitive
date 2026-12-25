// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch12-1",
    "set": "pre",
    "ch": "ch12",
    "type": "order",
    "q": "Remettez dans l’ordre les temps d’une séance type.",
    "items": [
      "Retour sur la tâche à domicile",
      "Rappel des objectifs",
      "Exercices avec stratégies et verbalisation",
      "Lien avec la vie réelle",
      "Choix de la nouvelle tâche à domicile"
    ],
    "explain": "Une structure stable rassure et soutient la mémoire ; le lien avec la vie réelle prépare le transfert."
  },
  {
    "id": "pre-ch12-2",
    "set": "pre",
    "ch": "ch12",
    "type": "single",
    "q": "Une personne veut ne plus oublier ses rendez-vous. Quelle tâche à domicile est la plus écologique ?",
    "options": [
      "Programmer ses deux prochains rendez-vous avec une alarme, puis noter si elle y est allée à l’heure",
      "Apprendre une liste de mots",
      "Refaire un exercice papier de mémoire",
      "Regarder un documentaire sur la mémoire"
    ],
    "answer": 0,
    "explain": "La tâche porte directement sur la situation visée, avec une stratégie explicite et un critère de réussite."
  },
  {
    "id": "pre-ch12-3",
    "set": "pre",
    "ch": "ch12",
    "type": "tf",
    "q": "Une tâche à domicile non réalisée doit être passée sous silence pour ne pas mettre la personne en difficulté.",
    "answer": 1,
    "explain": "On en parle sans jugement : comprendre l’obstacle (oubli, sens, difficulté) permet d’ajuster la tâche."
  },
  {
    "id": "pre-ch12-4",
    "set": "pre",
    "ch": "ch12",
    "type": "single",
    "q": "Lequel de ces choix est un piège majeur en remédiation cognitive ?",
    "options": [
      "Enchaîner des exercices sans objectif fonctionnel ni travail de transfert",
      "Fixer des objectifs avec la personne",
      "Réévaluer à la fin du programme",
      "Utiliser des jeux de société"
    ],
    "answer": 0,
    "explain": "Sans objectif ni transfert, les progrès risquent de rester confinés à la salle de séance."
  },
  {
    "id": "post-ch12-1",
    "set": "post",
    "ch": "ch12",
    "type": "match",
    "q": "Associez chaque fonction à une stratégie adaptée.",
    "pairs": [
      [
        "Attention",
        "Supprimer les distracteurs et faire une tâche à la fois"
      ],
      [
        "Mémoire de travail",
        "Fractionner et noter au fur et à mesure"
      ],
      [
        "Mémoire épisodique",
        "Catégoriser, associer, utiliser un agenda"
      ],
      [
        "Planification",
        "Découper en étapes et cocher une liste"
      ],
      [
        "Style attributionnel",
        "Chercher d’autres explications et vérifier"
      ]
    ],
    "explain": "Chaque fonction a ses stratégies internes et ses aides externes, à rendre explicites."
  },
  {
    "id": "post-ch12-2",
    "set": "post",
    "ch": "ch12",
    "type": "multi",
    "q": "Quelles sont les qualités d’une bonne tâche à domicile ?",
    "options": [
      "Écologique",
      "Réalisable",
      "Liée aux objectifs de la personne",
      "Choisie avec elle",
      "La plus difficile possible pour progresser vite",
      "Identique pour tous les participants"
    ],
    "answer": [
      0,
      1,
      2,
      3
    ],
    "explain": "Une tâche trop difficile mène à l’échec et au découragement ; une tâche standard perd son sens pour la personne.",
    "ref": [
      "crrTransfert"
    ]
  },
  {
    "id": "post-ch12-3",
    "set": "post",
    "ch": "ch12",
    "type": "single",
    "q": "Que doit contenir le compte rendu de fin de programme ?",
    "options": [
      "Le programme suivi, l’assiduité, l’évolution des tests, des répercussions et des objectifs, les stratégies acquises et la suite proposée",
      "Uniquement les scores aux tests",
      "Uniquement le nombre de séances",
      "Un diagnostic psychiatrique"
    ],
    "answer": 0,
    "explain": "Il rend compte des changements dans la vie de la personne autant que des tests, et prépare la suite du PSI."
  },
  {
    "id": "post-ch12-4",
    "set": "post",
    "ch": "ch12",
    "type": "single",
    "stem": "En groupe d’entraînement métacognitif, un participant conclut très vite à partir d’un seul indice et se dit sûr de lui à 100 %.",
    "q": "Quelle est la réponse la plus adaptée ?",
    "options": [
      "L’inviter à envisager d’autres explications et à rassembler plus d’indices, sans le contredire frontalement",
      "Lui donner la bonne réponse pour avancer",
      "Lui faire remarquer devant le groupe qu’il se trompe souvent",
      "Passer au participant suivant"
    ],
    "answer": 0,
    "explain": "La démarche métacognitive fait expérimenter le biais sans confrontation, dans un cadre sécurisant.",
    "ref": [
      "moritz2007"
    ]
  },
  {
    "id": "post-ch12-5",
    "set": "post",
    "ch": "ch12",
    "type": "tf",
    "q": "Les jeux de société peuvent servir à l’entraînement et au transfert, à condition d’expliciter les stratégies mobilisées.",
    "answer": 0,
    "explain": "Ils motivent, se partagent avec les proches et créent des situations sociales réelles."
  },
  {
    "id": "post-ch12-6",
    "set": "post",
    "ch": "ch12",
    "type": "single",
    "stem": "Après douze séances de CRT, M. D. progresse aux exercices mais n’a fait aucune tâche à domicile. Il dit qu’elles « ne servent à rien ».",
    "q": "Que faire ?",
    "options": [
      "Revoir avec lui le sens des tâches, en choisir une qui touche directement son objectif et en réduire la difficulté",
      "Arrêter le programme",
      "Imposer deux tâches par semaine",
      "Continuer sans tâches puisqu’il progresse"
    ],
    "answer": 0,
    "explain": "Sans transfert, les progrès en séance risquent de ne pas changer sa vie. Le sens de la tâche conditionne l’engagement.",
    "ref": [
      "medalia2011"
    ]
  },
  {
    "id": "ch12-act-1",
    "set": "act",
    "ch": "ch12",
    "type": "single",
    "stem": "Objectif de M. B. : « Aller seul au GEM en bus, le mercredi. » Il a des difficultés de planification et se sent vite perdu dans les correspondances.",
    "q": "Quelle tâche à domicile proposer pour la première semaine ?",
    "options": [
      "Préparer l’itinéraire la veille avec une capture d’écran, faire le trajet accompagné une première fois, noter ce qui a aidé",
      "Faire le trajet seul dès cette semaine, sans préparation",
      "Apprendre par cœur le plan du réseau",
      "Attendre la fin du programme pour essayer"
    ],
    "answer": 0,
    "explain": "Progressive, écologique et outillée : une première réussite accompagnée prépare le trajet en autonomie."
  }
];
