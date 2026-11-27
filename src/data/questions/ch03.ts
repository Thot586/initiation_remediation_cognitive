// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch3-1",
    "set": "pre",
    "ch": "ch3",
    "type": "single",
    "q": "Qui fixe les objectifs du plan de suivi individualisé ?",
    "options": [
      "La personne, avec l’aide de l’équipe",
      "Le médecin référent",
      "L’équipe, en réunion de synthèse, sans la personne",
      "Le centre support régional"
    ],
    "answer": 0,
    "explain": "L’équipe éclaire, propose et donne son avis ; les objectifs sont choisis par la personne, si possible formulés avec ses mots."
  },
  {
    "id": "pre-ch3-2",
    "set": "pre",
    "ch": "ch3",
    "type": "multi",
    "q": "Quels volets comporte habituellement l’évaluation multidisciplinaire en réhabilitation ?",
    "options": [
      "Clinique",
      "Neuropsychologique",
      "Fonctionnel",
      "Social",
      "Génétique",
      "Judiciaire"
    ],
    "answer": [
      0,
      1,
      2,
      3
    ],
    "explain": "Clinique, neuropsychologique, fonctionnel et social : chaque professionnel explore un volet, puis les regards sont croisés en synthèse."
  },
  {
    "id": "pre-ch3-3",
    "set": "pre",
    "ch": "ch3",
    "type": "tf",
    "q": "La restitution des résultats à la personne est facultative si le PSI est bien rédigé.",
    "answer": 1,
    "explain": "La restitution est une étape à part entière, et déjà un soin : elle donne du sens aux difficultés et prépare des objectifs partagés."
  },
  {
    "id": "pre-ch3-4",
    "set": "pre",
    "ch": "ch3",
    "type": "single",
    "q": "Que cherche-t-on à identifier lors de l’évaluation ?",
    "options": [
      "Les capacités préservées autant que les difficultés",
      "Uniquement les déficits à corriger",
      "Le taux de handicap pour la MDPH",
      "Le diagnostic exact"
    ],
    "answer": 0,
    "explain": "Les ressources sont des leviers concrets pour le plan ; une évaluation centrée sur les seuls déficits décourage et oriente mal."
  },
  {
    "id": "post-ch3-1",
    "set": "post",
    "ch": "ch3",
    "type": "order",
    "q": "Remettez les étapes du parcours de réhabilitation dans l’ordre.",
    "items": [
      "Premier contact et recueil de la demande",
      "Évaluation multidisciplinaire",
      "Synthèse entre intervenants",
      "Restitution à la personne",
      "Construction du PSI avec la personne",
      "Réévaluation et mise à jour du PSI"
    ],
    "explain": "On ne propose un outil qu’après avoir identifié et partagé le besoin."
  },
  {
    "id": "post-ch3-2",
    "set": "post",
    "ch": "ch3",
    "type": "single",
    "stem": "Mme L., 34 ans, place les amitiés tout en bas de son échelle de satisfaction et les signale comme prioritaires. Elle ne voit plus ses amies depuis son hospitalisation.",
    "q": "Quel objectif est le mieux formulé pour son PSI ?",
    "options": [
      "« Je voudrais revoir des amies une fois par semaine d’ici l’été. »",
      "Améliorer les habiletés sociales.",
      "Réduire l’isolement social du patient.",
      "Travailler la cognition sociale."
    ],
    "answer": 0,
    "explain": "L’objectif est formulé avec ses mots, concret, observable et daté. Les autres propositions décrivent des moyens ou des intentions de l’équipe."
  },
  {
    "id": "post-ch3-3",
    "set": "post",
    "ch": "ch3",
    "type": "multi",
    "q": "Quelles rubriques trouve-t-on pour chaque domaine du PSI ?",
    "options": [
      "La situation actuelle",
      "La situation souhaitée",
      "Les ressources et les freins",
      "Les soins et accompagnements proposés",
      "Le pronostic à cinq ans",
      "Un score de dangerosité"
    ],
    "answer": [
      0,
      1,
      2,
      3
    ],
    "explain": "Le PSI met en regard la situation actuelle et la situation souhaitée, les leviers et obstacles, et les soins choisis."
  },
  {
    "id": "post-ch3-4",
    "set": "post",
    "ch": "ch3",
    "type": "single",
    "q": "Une personne hospitalisée depuis trois semaines, désormais stabilisée, vous est adressée. Que faire ?",
    "options": [
      "Commencer l’évaluation et préparer le PSI pendant l’hospitalisation, avec l’équipe qui assurera le suivi ensuite",
      "Attendre six mois après la sortie",
      "Refuser : la réhabilitation ne concerne que l’ambulatoire",
      "Attendre une rémission complète"
    ],
    "answer": 0,
    "explain": "Commencer à l’hôpital évite les parcours en pointillés. On réserve seulement les tests cognitifs approfondis à une période stabilisée."
  },
  {
    "id": "post-ch3-5",
    "set": "post",
    "ch": "ch3",
    "type": "match",
    "q": "Associez chaque professionnel au volet d’évaluation qu’il assure le plus souvent.",
    "pairs": [
      [
        "Neuropsychologue",
        "Évaluation cognitive"
      ],
      [
        "Ergothérapeute",
        "Évaluation fonctionnelle par mises en situation"
      ],
      [
        "Assistant de service social",
        "Évaluation des droits, du logement et des ressources"
      ],
      [
        "Psychiatre, psychologue, infirmier",
        "Évaluation clinique"
      ]
    ],
    "explain": "Les rôles peuvent varier selon les équipes, mais chaque volet a ses outils et ses compétences."
  },
  {
    "id": "post-ch3-6",
    "set": "post",
    "ch": "ch3",
    "type": "single",
    "q": "Pourquoi proposer une échelle de satisfaction par domaine avant de construire le PSI ?",
    "options": [
      "Pour que la personne indique ce qui la satisfait, ce qu’elle veut changer et ses priorités",
      "Pour calculer un score global de handicap",
      "Pour comparer la personne à une norme",
      "Pour remplacer l’évaluation clinique"
    ],
    "answer": 0,
    "explain": "Elle hiérarchise les priorités avec la personne, renforce sa motivation et sert de point de départ pour mesurer le changement."
  },
  {
    "id": "ch3-act-1",
    "set": "act",
    "ch": "ch3",
    "type": "order",
    "q": "Remettez ces étapes dans l’ordre.",
    "items": [
      "Recueillir la demande",
      "Évaluer les capacités et les difficultés",
      "Croiser les regards en synthèse",
      "Restituer à la personne",
      "Co-construire le plan",
      "Réévaluer"
    ],
    "explain": "C’est le parcours en six étapes présenté dans le cours."
  },
  {
    "id": "ch3-act-2",
    "set": "act",
    "ch": "ch3",
    "type": "match",
    "q": "Associez chaque outil à ce qu’il permet d’explorer.",
    "pairs": [
      [
        "ELADEB",
        "Les difficultés et besoins d’aide perçus par la personne"
      ],
      [
        "AERES",
        "Les ressources de la personne et de son entourage"
      ],
      [
        "Bilan neuropsychologique",
        "Les fonctions cognitives"
      ],
      [
        "Échelle de satisfaction du PSI",
        "La satisfaction et les priorités par domaine de vie"
      ],
      [
        "ISMI",
        "L’autostigmatisation"
      ]
    ],
    "explain": "Les outils d’auto-évaluation complètent ceux des professionnels.",
    "ref": [
      "eladeb"
    ]
  },
  {
    "id": "ch3-act-3",
    "set": "act",
    "ch": "ch3",
    "type": "single",
    "q": "Lequel de ces objectifs est le mieux formulé ?",
    "options": [
      "« Je voudrais faire mes courses seul, avec une liste, une fois par semaine, d’ici deux mois. »",
      "Améliorer l’autonomie dans la vie quotidienne.",
      "Prendre régulièrement son traitement.",
      "Participer à l’atelier cuisine."
    ],
    "answer": 0,
    "explain": "Il est choisi par la personne, concret, observable et daté. « Prendre son traitement » et « participer à l’atelier » sont des moyens, pas des objectifs de vie."
  }
];
