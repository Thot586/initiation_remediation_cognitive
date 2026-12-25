// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch2-1",
    "set": "pre",
    "ch": "ch2",
    "type": "single",
    "q": "Quelle proposition décrit le mieux le rétablissement personnel ?",
    "options": [
      "Un processus propre à chaque personne pour mener une vie satisfaisante et porteuse de sens, avec ou sans symptômes",
      "La disparition durable des symptômes",
      "Le retour exact au niveau de fonctionnement d’avant la maladie",
      "L’arrêt de tout traitement"
    ],
    "answer": 0,
    "explain": "Le rétablissement personnel se définit du point de vue de la personne. La rémission des symptômes correspond au rétablissement clinique.",
    "ref": [
      "anthony1993"
    ]
  },
  {
    "id": "pre-ch2-2",
    "set": "pre",
    "ch": "ch2",
    "type": "multi",
    "q": "Quels processus composent le modèle CHIME du rétablissement ?",
    "options": [
      "Le lien",
      "L’espoir",
      "L’identité",
      "Le sens",
      "Le pouvoir d’agir",
      "La guérison",
      "L’observance"
    ],
    "answer": [
      0,
      1,
      2,
      3,
      4
    ],
    "explain": "CHIME : Connectedness, Hope, Identity, Meaning, Empowerment, soit lien, espoir, identité, sens et pouvoir d’agir.",
    "ref": [
      "leamy2011"
    ]
  },
  {
    "id": "pre-ch2-3",
    "set": "pre",
    "ch": "ch2",
    "type": "tf",
    "q": "Dans une approche orientée rétablissement, le soignant ne donne plus son avis sur les traitements.",
    "answer": 1,
    "explain": "Le soignant partage son expertise et son avis, y compris sur les risques. La décision est prise ensemble, en tenant compte des préférences de la personne."
  },
  {
    "id": "pre-ch2-4",
    "set": "pre",
    "ch": "ch2",
    "type": "single",
    "q": "Laquelle de ces phrases est la plus cohérente avec une posture orientée rétablissement ?",
    "options": [
      "« Qu’est-ce qui compte pour vous en ce moment ? »",
      "« Il faut d’abord être stabilisé avant de penser à travailler. »",
      "« Ce projet n’est pas réaliste. »",
      "« L’équipe a décidé que vous iriez en foyer. »"
    ],
    "answer": 0,
    "explain": "Partir de ce qui compte pour la personne est le point de départ de tout plan co-construit. Les autres phrases ferment la discussion ou décident à sa place."
  },
  {
    "id": "post-ch2-1",
    "set": "post",
    "ch": "ch2",
    "type": "single",
    "q": "Une personne commence à envisager qu’une vie meilleure est possible et qu’elle existe au-delà de la maladie. À quel stade du modèle d’Andresen cela correspond-il ?",
    "options": [
      "Moratoire",
      "Conscience",
      "Préparation",
      "Reconstruction",
      "Croissance"
    ],
    "answer": 1,
    "keepOrder": true,
    "explain": "La conscience est la première lueur d’espoir. La préparation vient ensuite : faire le point sur ses forces et commencer à travailler des compétences.",
    "ref": [
      "andresen2003"
    ]
  },
  {
    "id": "post-ch2-2",
    "set": "post",
    "ch": "ch2",
    "type": "order",
    "q": "Remettez dans l’ordre les cinq stades du rétablissement décrits par Andresen et ses collègues.",
    "items": [
      "Moratoire",
      "Conscience",
      "Préparation",
      "Reconstruction",
      "Croissance"
    ],
    "explain": "Moratoire, conscience, préparation, reconstruction, croissance. Les retours en arrière sont fréquents et ne sont pas des échecs.",
    "ref": [
      "andresen2003"
    ]
  },
  {
    "id": "post-ch2-3",
    "set": "post",
    "ch": "ch2",
    "type": "multi",
    "q": "Lesquelles de ces idées font partie des « mauvais usages » du rétablissement décrits par Slade et ses collègues ?",
    "options": [
      "La contrainte aide au rétablissement",
      "Le rétablissement ne concerne pas mes patients",
      "S’orienter vers le rétablissement justifie de fermer des services",
      "Le soutien par les pairs nourrit l’espoir",
      "Décider ensemble renforce le pouvoir d’agir"
    ],
    "answer": [
      0,
      1,
      2
    ],
    "explain": "Les deux dernières propositions sont des pratiques soutenues par des données. Les trois premières figurent parmi les sept mauvais usages.",
    "ref": [
      "slade2014"
    ]
  },
  {
    "id": "post-ch2-4",
    "set": "post",
    "ch": "ch2",
    "type": "single",
    "q": "Que montre principalement la méta-analyse des essais de décision partagée dans la psychose ?",
    "options": [
      "Une augmentation modeste du sentiment de pouvoir d’agir",
      "La disparition des hospitalisations sans consentement",
      "Une aggravation des symptômes",
      "Une absence d’effet sur tous les critères"
    ],
    "answer": 0,
    "explain": "Onze essais, dont six mesurent le pouvoir d’agir : effet modeste mais significatif ; la baisse des soins sans consentement n’atteint pas la significativité.",
    "ref": [
      "stovell2016"
    ]
  },
  {
    "id": "post-ch2-5",
    "set": "post",
    "ch": "ch2",
    "type": "match",
    "q": "Associez chaque situation au processus CHIME qu’elle illustre le mieux.",
    "pairs": [
      [
        "Rejoindre un groupe d’entraide et s’y faire des amis",
        "Lien"
      ],
      [
        "Entendre un pair raconter comment il a repris le travail",
        "Espoir"
      ],
      [
        "Se présenter comme « père et cuisinier » plutôt que par son diagnostic",
        "Identité"
      ],
      [
        "S’engager comme bénévole dans une association qui lui tient à cœur",
        "Sens"
      ],
      [
        "Choisir soi-même ses objectifs de soins",
        "Pouvoir d’agir"
      ]
    ],
    "explain": "Chaque processus peut être soutenu par des actions concrètes du service.",
    "ref": [
      "leamy2011"
    ]
  },
  {
    "id": "post-ch2-6",
    "set": "post",
    "ch": "ch2",
    "type": "single",
    "stem": "Mme R., 45 ans, entend encore des voix chaque jour. Elle a repris un travail à mi-temps, s’occupe de son fils et dit : « Je vis la vie que j’ai choisie. »",
    "q": "Comment qualifier sa situation ?",
    "options": [
      "Un rétablissement personnel bien engagé, sans rétablissement clinique complet",
      "Un rétablissement clinique complet",
      "Aucun rétablissement, puisqu’elle a encore des symptômes",
      "Une rechute en cours"
    ],
    "answer": 0,
    "explain": "Les deux formes de rétablissement peuvent évoluer indépendamment : c’est tout l’intérêt de la distinction."
  },
  {
    "id": "ch2-act-1",
    "set": "act",
    "ch": "ch2",
    "type": "match",
    "q": "Associez chaque formulation à sa reformulation orientée rétablissement.",
    "pairs": [
      [
        "« Il est dans le déni. »",
        "« Il ne partage pas notre lecture de la situation pour l’instant. »"
      ],
      [
        "« Elle n’est pas compliante. »",
        "« Elle a des raisons de ne pas prendre ce traitement : explorons-les. »"
      ],
      [
        "« Ce projet n’est pas réaliste. »",
        "« Quelles seraient les premières étapes ? »"
      ],
      [
        "« C’est un schizophrène. »",
        "« C’est une personne qui vit avec une schizophrénie. »"
      ]
    ],
    "explain": "Les reformulations décrivent la situation sans étiqueter la personne et ouvrent des pistes d’action."
  },
  {
    "id": "ch2-act-2",
    "set": "act",
    "ch": "ch2",
    "type": "tf",
    "q": "Adopter une posture orientée rétablissement signifie laisser la personne seule face à ses choix.",
    "answer": 1,
    "explain": "Non : on informe, on donne un avis professionnel, on propose des soins efficaces et on prépare un plan de secours, puis on respecte la décision."
  }
];
