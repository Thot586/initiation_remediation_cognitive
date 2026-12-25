// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch10-1",
    "set": "pre",
    "ch": "ch10",
    "type": "single",
    "q": "Par convention, un d de Cohen de 0,5 correspond à un effet…",
    "options": [
      "moyen",
      "négligeable",
      "petit",
      "très grand"
    ],
    "answer": 0,
    "keepOrder": true,
    "explain": "Repères de Cohen : 0,2 petit, 0,5 moyen, 0,8 grand. Ce sont des repères, pas des verdicts cliniques."
  },
  {
    "id": "pre-ch10-2",
    "set": "pre",
    "ch": "ch10",
    "type": "tf",
    "q": "La remédiation cognitive améliore la cognition mais pas le fonctionnement quotidien.",
    "answer": 1,
    "explain": "Les méta-analyses montrent aussi un effet sur le fonctionnement, plus net avec la réhabilitation associée.",
    "ref": [
      "wykes2011",
      "vita2021"
    ]
  },
  {
    "id": "pre-ch10-3",
    "set": "pre",
    "ch": "ch10",
    "type": "single",
    "q": "D’après une grande méta-analyse de 2021, quelles personnes tirent plutôt davantage de bénéfice de la remédiation ?",
    "options": [
      "Celles qui ont moins d’années d’études et un QI prémorbide plus bas",
      "Les plus diplômées",
      "Celles qui n’ont aucun symptôme",
      "Seulement les moins de 20 ans"
    ],
    "answer": 0,
    "explain": "Ces profils ne sont pas des contre-indications, au contraire.",
    "ref": [
      "vita2021"
    ]
  },
  {
    "id": "pre-ch10-4",
    "set": "pre",
    "ch": "ch10",
    "type": "single",
    "q": "Selon une enquête française publiée en 2026, quelle part des professionnels interrogés déclare utiliser la remédiation cognitive ?",
    "options": [
      "Environ un tiers",
      "Presque tous",
      "Aucun",
      "Environ neuf sur dix"
    ],
    "answer": 0,
    "explain": "36,5 % déclarent l’utiliser, alors que 89 % jugent l’évaluation cognitive pertinente. L’enquête, en ligne, compte 104 réponses, surtout de psychiatres.",
    "ref": [
      "amp2026"
    ]
  },
  {
    "id": "post-ch10-1",
    "set": "post",
    "ch": "ch10",
    "type": "single",
    "q": "Dans la méta-analyse de Wykes et al. (2011), qu’en est-il de l’effet sur les symptômes ?",
    "options": [
      "Il était faible et disparaissait au suivi",
      "Il était fort et durable",
      "Il n’a pas été étudié",
      "Il était négatif"
    ],
    "answer": 0,
    "explain": "Les effets sur la cognition et le fonctionnement étaient durables ; l’effet sur les symptômes, lui, était faible et non maintenu.",
    "ref": [
      "wykes2011"
    ]
  },
  {
    "id": "post-ch10-2",
    "set": "post",
    "ch": "ch10",
    "type": "match",
    "q": "Associez chaque méta-analyse à son résultat.",
    "pairs": [
      [
        "Vita et al., 2021",
        "130 études : cognition 0,29, fonctionnement 0,22"
      ],
      [
        "Wykes et al., 2011",
        "40 études : cognition 0,45, fonctionnement 0,42"
      ],
      [
        "Cella et al., 2017",
        "Symptômes négatifs : 0,30, maintenu au suivi"
      ],
      [
        "Penney et al., 2022",
        "MCT : idées délirantes 0,69"
      ]
    ],
    "explain": "Des ordres de grandeur à connaître pour parler de la remédiation avec précision."
  },
  {
    "id": "post-ch10-3",
    "set": "post",
    "ch": "ch10",
    "type": "multi",
    "q": "Quels facteurs sont associés à une meilleure efficacité ?",
    "options": [
      "Un thérapeute actif et formé",
      "Un développement structuré de stratégies",
      "L’intégration à la réhabilitation psychosociale",
      "La stabilité clinique",
      "Un très grand nombre de séances"
    ],
    "answer": [
      0,
      1,
      2,
      3
    ],
    "explain": "Un très grand nombre de séances n’est pas la condition mise en avant : le thérapeute, les stratégies, l’intégration aux soins et la stabilité le sont. La durée en semaines est toutefois liée aux gains de fonctionnement.",
    "ref": [
      "vita2021",
      "wykes2011",
      "lejeune2021"
    ]
  },
  {
    "id": "post-ch10-4",
    "set": "post",
    "ch": "ch10",
    "type": "single",
    "q": "Pour un effet d = 0,29, la probabilité de supériorité est d’environ 58 %. Qu’est-ce que cela signifie ?",
    "options": [
      "Une personne traitée tirée au hasard a 58 % de chances d’avoir un meilleur score qu’une personne témoin",
      "58 % des personnes guérissent",
      "L’effet concerne 58 % des fonctions cognitives",
      "42 % des personnes s’aggravent"
    ],
    "answer": 0,
    "explain": "À 50 %, il n’y aurait aucun effet. C’est une façon parlante de présenter un effet modeste mais réel."
  },
  {
    "id": "post-ch10-5",
    "set": "post",
    "ch": "ch10",
    "type": "multi",
    "q": "Quelles sont les limites de la remédiation cognitive ?",
    "options": [
      "Des effets moyens modestes et variables",
      "Un transfert qui n’est pas automatique",
      "Un usage encore limité",
      "Des effets indésirables graves fréquents",
      "Une inefficacité démontrée en cognition sociale"
    ],
    "answer": [
      0,
      1,
      2
    ],
    "explain": "La remédiation est bien tolérée, et les programmes de cognition sociale ont des effets nets."
  },
  {
    "id": "post-ch10-6",
    "set": "post",
    "ch": "ch10",
    "type": "single",
    "q": "Dans la méta-analyse de Kurtz et Richardson (2012), sur quoi l’entraînement de la cognition sociale a-t-il l’effet le plus marqué ?",
    "options": [
      "La reconnaissance des émotions",
      "Le style attributionnel",
      "La perception sociale",
      "La vitesse de traitement"
    ],
    "answer": 0,
    "explain": "Effets de 0,71 à 1,01 sur la reconnaissance des émotions ; pas d’effet significatif sur les attributions ni la perception sociale.",
    "ref": [
      "kurtz2012"
    ]
  },
  {
    "id": "ch10-act-1",
    "set": "act",
    "ch": "ch10",
    "type": "single",
    "q": "Pour un effet d = 0,45, la probabilité de supériorité est d’environ…",
    "options": [
      "63 %",
      "45 %",
      "90 %",
      "50 %"
    ],
    "answer": 0,
    "explain": "Elle se calcule à partir de la loi normale : environ 62 à 63 %. Utilisez le simulateur du cours pour vérifier."
  },
  {
    "id": "ch10-act-2",
    "set": "act",
    "ch": "ch10",
    "type": "single",
    "q": "Comment présenter à une personne ce qu’elle peut attendre de la remédiation ?",
    "options": [
      "Des progrès réels mais souvent modestes, plus visibles au quotidien si l’on travaille ensemble le transfert vers ses objectifs",
      "Une mémoire redevenue normale",
      "Probablement aucun effet",
      "La guérison de la maladie"
    ],
    "answer": 0,
    "explain": "Une information honnête soutient l’espoir sans créer de fausses attentes, et prépare l’engagement."
  }
];
