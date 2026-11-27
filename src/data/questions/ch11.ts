// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch11-1",
    "set": "pre",
    "ch": "ch11",
    "type": "single",
    "q": "Combien de questions compte l’ERF-CS ?",
    "options": [
      "4",
      "14",
      "30",
      "50"
    ],
    "answer": 1,
    "keepOrder": true,
    "explain": "Quatorze questions, réparties en quatre domaines de la cognition sociale.",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "pre-ch11-2",
    "set": "pre",
    "ch": "ch11",
    "type": "single",
    "q": "Quand réaliser un bilan neuropsychologique en vue d’une remédiation ?",
    "options": [
      "En période stabilisée, avec un traitement ajusté",
      "En pleine décompensation, pour mesurer la gravité",
      "Le jour de l’admission à l’hôpital",
      "Seulement après la remédiation"
    ],
    "answer": 0,
    "explain": "En phase aiguë, les résultats reflètent l’état clinique plus que les capacités de la personne.",
    "ref": [
      "franckRC"
    ]
  },
  {
    "id": "pre-ch11-3",
    "set": "pre",
    "ch": "ch11",
    "type": "tf",
    "q": "L’ERF-CS mesure les performances de cognition sociale à l’aide de tests chronométrés.",
    "answer": 1,
    "explain": "C’est un questionnaire semi-structuré sur les répercussions au quotidien ; les performances sont mesurées par le bilan.",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "pre-ch11-4",
    "set": "pre",
    "ch": "ch11",
    "type": "single",
    "q": "Un score z de −2 correspond environ au…",
    "options": [
      "2e percentile",
      "20e percentile",
      "50e percentile",
      "98e percentile"
    ],
    "answer": 0,
    "keepOrder": true,
    "explain": "Environ 2 % de la population de référence obtient un score inférieur. Utilisez le convertisseur pour visualiser."
  },
  {
    "id": "post-ch11-1",
    "set": "post",
    "ch": "ch11",
    "type": "match",
    "q": "Associez chaque thème de l’ERF-CS à son domaine.",
    "pairs": [
      [
        "Savoir si un sourire est sincère",
        "Processus émotionnels"
      ],
      [
        "Comprendre ce que pensent les personnages d’un film",
        "Théorie de l’esprit"
      ],
      [
        "Avoir l’impression que des inconnus sont hostiles",
        "Style attributionnel"
      ],
      [
        "Adapter son comportement selon l’interlocuteur",
        "Perception et connaissances sociales"
      ]
    ],
    "explain": "Émotions (1 à 4), théorie de l’esprit (5 à 8), attributions (9 à 11), perception sociale (12 à 14).",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "post-ch11-2",
    "set": "post",
    "ch": "ch11",
    "type": "multi",
    "q": "Pour chaque réponse positive à l’ERF-CS, que fait l’évaluateur ?",
    "options": [
      "Il demande des exemples concrets",
      "Il précise les circonstances",
      "Il fait coter la fréquence de 1 à 5",
      "Il fait coter la pénibilité de 1 à 5",
      "Il calcule un quotient social"
    ],
    "answer": [
      0,
      1,
      2,
      3
    ],
    "explain": "Les exemples et les circonstances servent ensuite à formuler les objectifs.",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "post-ch11-3",
    "set": "post",
    "ch": "ch11",
    "type": "single",
    "q": "Quels domaines explore l’ERF de Vianin ?",
    "options": [
      "Les domaines neurocognitifs travaillés par RECOS : mémoire, attention, raisonnement, fonctions exécutives, vitesse",
      "Les quatre domaines de la cognition sociale",
      "Les symptômes positifs et négatifs",
      "La qualité de vie"
    ],
    "answer": 0,
    "explain": "Ses six domaines correspondent aux modules de RECOS, ce qui en fait un outil de choix des modules.",
    "ref": [
      "erfVianin",
      "vianinItw"
    ]
  },
  {
    "id": "post-ch11-4",
    "set": "post",
    "ch": "ch11",
    "type": "single",
    "q": "Qu’est-ce que l’ERC (Vianin et al., 2020) ?",
    "options": [
      "Une hétéro-évaluation du fonctionnement en huit sous-échelles, avant et après la remédiation, par un professionnel autre que le thérapeute",
      "Un auto-questionnaire de plainte cognitive",
      "Un test chronométré de mémoire",
      "Une échelle de symptômes"
    ],
    "answer": 0,
    "explain": "Cotation de 1 (fonctionnement élevé) à 6 sur le dernier mois, dans quatre domaines.",
    "ref": [
      "vianinERC"
    ]
  },
  {
    "id": "post-ch11-5",
    "set": "post",
    "ch": "ch11",
    "type": "single",
    "q": "Pourquoi l’item 11 de l’ERF-CS (impression de provoquer moqueries ou agacement) doit-il être interprété avec le bilan ?",
    "options": [
      "Il mobilise plusieurs processus : attributions, théorie de l’esprit et émotions",
      "Il est facultatif",
      "Il ne se cote pas",
      "Il mesure la mémoire"
    ],
    "answer": 0,
    "explain": "Plusieurs items font appel à plus d’un domaine ; le bilan aide à identifier le processus en cause.",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "post-ch11-6",
    "set": "post",
    "ch": "ch11",
    "type": "single",
    "stem": "Bilan de M. S. : mémoire de travail z = −2,1 ; vitesse de traitement z = −1,8 ; mémoire verbale z = −0,4. À l’ERF, il décrit surtout du mal à suivre le rythme au travail.",
    "q": "Quel objectif prioritaire proposer ?",
    "options": [
      "Travailler la vitesse et la mémoire de travail en lien avec son poste, avec un objectif formulé avec lui",
      "Travailler la mémoire verbale, souvent la plus touchée dans la schizophrénie",
      "Travailler tous les domaines à la fois",
      "Aucun, puisqu’il ne se plaint pas de sa mémoire"
    ],
    "answer": 0,
    "explain": "On croise les scores et le retentissement : les fonctions altérées qui gênent son objectif sont prioritaires."
  },
  {
    "id": "ch11-act-1",
    "set": "act",
    "ch": "ch11",
    "type": "match",
    "q": "Associez chaque score z à son percentile approximatif.",
    "pairs": [
      [
        "z = 0",
        "50e percentile"
      ],
      [
        "z = −1",
        "16e percentile"
      ],
      [
        "z = −1,65",
        "5e percentile"
      ],
      [
        "z = −2",
        "2e percentile"
      ]
    ],
    "choices": [
      "50e percentile",
      "16e percentile",
      "5e percentile",
      "2e percentile"
    ],
    "keepChoiceOrder": true,
    "explain": "Vérifiez avec le convertisseur de scores du cours."
  },
  {
    "id": "ch11-act-2",
    "set": "act",
    "ch": "ch11",
    "type": "order",
    "q": "Remettez dans l’ordre la passation de l’ERF-CS.",
    "items": [
      "Présenter l’échelle et ses domaines",
      "Lire chaque question avec la personne",
      "Si la réponse est positive, demander des exemples et les circonstances",
      "Faire coter la fréquence et la pénibilité",
      "Reporter les résultats dans la grille par domaine",
      "Formuler des objectifs avec la personne"
    ],
    "explain": "Les exemples recueillis sont aussi importants que les chiffres.",
    "ref": [
      "erfcs"
    ]
  },
  {
    "id": "ch11-act-3",
    "set": "act",
    "ch": "ch11",
    "type": "single",
    "q": "Mme T. est sortie d’hospitalisation il y a une semaine ; elle est encore très sédatée. L’équipe demande un bilan neuropsychologique avant une remédiation. Que répondre ?",
    "options": [
      "Proposer de reporter le bilan à une période stabilisée, après ajustement du traitement",
      "Faire le bilan immédiatement pour ne pas perdre de temps",
      "Remplacer le bilan par la seule plainte de la patiente",
      "Renoncer à la remédiation"
    ],
    "answer": 0,
    "explain": "La sédation et la phase post-aiguë faussent les résultats. En attendant, on peut commencer la psychoéducation et préparer les objectifs.",
    "ref": [
      "franckRC"
    ]
  }
];
