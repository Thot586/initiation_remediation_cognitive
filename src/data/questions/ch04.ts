// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch4-1",
    "set": "pre",
    "ch": "ch4",
    "type": "single",
    "q": "Une personne souhaite reprendre un travail. Quel outil a le plus haut niveau de preuve pour l’aider à obtenir un emploi en milieu ordinaire ?",
    "options": [
      "L’emploi accompagné de type IPS",
      "Un long stage de préparation en atelier protégé",
      "La psychoéducation",
      "L’entraînement des compétences sociales"
    ],
    "answer": 0,
    "explain": "L’IPS multiplie par environ 2,4 les chances d’obtenir un emploi ordinaire par rapport aux services de réinsertion classiques, avec des résultats concordants dans de nombreux pays.",
    "ref": [
      "modini2016"
    ]
  },
  {
    "id": "pre-ch4-2",
    "set": "pre",
    "ch": "ch4",
    "type": "tf",
    "q": "Les interventions auprès des familles réduisent le risque de rechute de la personne.",
    "answer": 0,
    "explain": "Dans la revue Cochrane, on évite une rechute pour environ sept familles accompagnées.",
    "ref": [
      "pharoah2010"
    ]
  },
  {
    "id": "pre-ch4-3",
    "set": "pre",
    "ch": "ch4",
    "type": "single",
    "q": "Le principe du « logement d’abord » consiste à…",
    "options": [
      "proposer un logement ordinaire sans exiger au préalable un traitement ou une abstinence",
      "exiger six mois d’abstinence avant tout logement",
      "réserver le logement aux personnes stabilisées",
      "passer d’abord par un foyer collectif"
    ],
    "answer": 0,
    "explain": "Le logement est un point de départ, pas une récompense. L’accompagnement intensif et la réduction des risques font le reste.",
    "ref": [
      "tsemberis2004",
      "tinland2020"
    ]
  },
  {
    "id": "pre-ch4-4",
    "set": "pre",
    "ch": "ch4",
    "type": "single",
    "q": "Quel est l’apport le plus spécifique d’un pair-aidant ?",
    "options": [
      "Un savoir expérientiel et un modèle d’espoir",
      "La prescription du traitement",
      "Le bilan neuropsychologique",
      "La mise en place d’une mesure de protection"
    ],
    "answer": 0,
    "explain": "Le pair-aidant mobilise son expérience vécue du trouble et du rétablissement : « si lui a pu, moi aussi »."
  },
  {
    "id": "post-ch4-1",
    "set": "post",
    "ch": "ch4",
    "type": "match",
    "q": "Associez chaque besoin à l’outil le plus adapté.",
    "pairs": [
      [
        "Comprendre son trouble et repérer ses signes d’alerte",
        "Psychoéducation"
      ],
      [
        "Retrouver un emploi en milieu ordinaire",
        "Emploi accompagné (IPS)"
      ],
      [
        "Préparer à froid ce qui doit se passer en cas de crise",
        "Directives anticipées ou plan de crise"
      ],
      [
        "Soutenir des parents épuisés et inquiets",
        "Intervention auprès des proches"
      ],
      [
        "Garder le lien malgré des hospitalisations répétées et des rendez-vous manqués",
        "Suivi intensif dans le milieu de vie"
      ]
    ],
    "explain": "Partir du besoin exprimé, puis choisir l’outil dont l’effet est démontré sur ce besoin."
  },
  {
    "id": "post-ch4-2",
    "set": "post",
    "ch": "ch4",
    "type": "single",
    "q": "Quel résultat principal a montré l’essai français sur les directives anticipées rédigées avec l’aide de pairs ?",
    "options": [
      "Moins d’hospitalisations sans consentement (27 % contre 40 %)",
      "Aucune différence sur aucun critère",
      "Plus d’hospitalisations, mais plus courtes",
      "Une baisse des seuls symptômes positifs"
    ],
    "answer": 0,
    "explain": "L’essai a aussi montré plus de pouvoir d’agir et de rétablissement personnel.",
    "ref": [
      "tinland2022"
    ]
  },
  {
    "id": "post-ch4-3",
    "set": "post",
    "ch": "ch4",
    "type": "multi",
    "q": "Quelles sont les limites fréquentes de la pair-aidance ?",
    "options": [
      "Une place et un statut parfois flous",
      "Un risque d’épuisement",
      "Un besoin de formation et de supervision",
      "Une aggravation démontrée des symptômes",
      "Une interdiction légale en France"
    ],
    "answer": [
      0,
      1,
      2
    ],
    "explain": "Les études ne montrent pas d’effet délétère ; les limites tiennent surtout à l’organisation et au soutien des pairs.",
    "ref": [
      "white2020"
    ]
  },
  {
    "id": "post-ch4-4",
    "set": "post",
    "ch": "ch4",
    "type": "single",
    "q": "Pourquoi l’IPS privilégie-t-il « placer puis former » ?",
    "options": [
      "On apprend mieux un travail en le faisant, avec un soutien, que dans des situations protégées qui transfèrent mal",
      "La formation coûte trop cher",
      "Les personnes n’ont pas besoin de soutien une fois en poste",
      "Les employeurs refusent les stagiaires"
    ],
    "answer": 0,
    "explain": "C’est un argument d’apprentissage : le transfert depuis des situations simulées est faible, alors que le soutien en situation réelle est efficace."
  },
  {
    "id": "post-ch4-5",
    "set": "post",
    "ch": "ch4",
    "type": "tf",
    "q": "La psychoéducation suffit à modifier durablement les comportements de santé.",
    "answer": 1,
    "explain": "L’information est nécessaire mais pas suffisante : il faut aussi des savoir-faire, de la motivation et un environnement favorable."
  },
  {
    "id": "post-ch4-6",
    "set": "post",
    "ch": "ch4",
    "type": "single",
    "stem": "M. L., 34 ans, a obtenu un poste de préparateur de commandes grâce à l’emploi accompagné. Après six semaines, son responsable signale des oublis de consignes et des erreurs quand les tâches s’enchaînent.",
    "q": "Quelle proposition est la plus pertinente ?",
    "options": [
      "Proposer une remédiation cognitive en parallèle, avec des objectifs liés au poste",
      "Arrêter l’emploi en attendant d’être mieux préparé",
      "Augmenter le traitement antipsychotique",
      "Orienter vers un groupe de psychoéducation"
    ],
    "answer": 0,
    "explain": "Associer remédiation cognitive et emploi accompagné améliore les résultats professionnels. On garde l’emploi et on travaille les difficultés au service du poste.",
    "ref": [
      "mcgurk2005"
    ]
  },
  {
    "id": "ch4-act-1",
    "set": "act",
    "ch": "ch4",
    "type": "match",
    "q": "Associez chaque souhait à l’outil le plus adapté.",
    "pairs": [
      [
        "Mieux vivre avec des voix qui persistent",
        "TCC des psychoses"
      ],
      [
        "Ne plus se définir par son diagnostic",
        "Lutte contre l’autostigmatisation"
      ],
      [
        "Retrouver de l’énergie et prévenir le diabète",
        "Activité physique et suivi somatique"
      ],
      [
        "Apprendre à engager une conversation et à dire non",
        "Entraînement des compétences sociales"
      ]
    ],
    "explain": "Chaque outil a une cible principale ; plusieurs peuvent se combiner dans un même PSI."
  },
  {
    "id": "ch4-act-2",
    "set": "act",
    "ch": "ch4",
    "type": "single",
    "stem": "Mme D., 38 ans, vit à la rue depuis deux ans. Elle a un trouble bipolaire et consomme de l’alcool. Les foyers ont refusé de l’accueillir à cause de ses consommations.",
    "q": "Quelle orientation est la plus adaptée ?",
    "options": [
      "Un dispositif « Un chez-soi d’abord »",
      "Attendre six mois d’abstinence avant toute demande",
      "Une hospitalisation de longue durée",
      "Une psychoéducation seule"
    ],
    "answer": 0,
    "explain": "Le logement d’abord s’adresse précisément aux personnes sans abri vivant avec un trouble psychique sévère, sans condition préalable d’abstinence.",
    "ref": [
      "tinland2020"
    ]
  },
  {
    "id": "ch4-act-3",
    "set": "act",
    "ch": "ch4",
    "type": "single",
    "q": "Les parents de Thomas, 23 ans, sont épuisés et n’osent plus lui parler de ses consommations de cannabis. Que leur proposer en premier ?",
    "options": [
      "Un programme court pour les proches, comme BREF, avec l’accord de Thomas",
      "D’attendre que Thomas en parle de lui-même",
      "De surveiller ses consommations à son insu",
      "De demander une hospitalisation"
    ],
    "answer": 0,
    "explain": "Un programme court permet d’informer, de soutenir et d’orienter les proches ; il se fait en accord avec la personne.",
    "ref": [
      "brefARS"
    ]
  }
];
