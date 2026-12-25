// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Question } from "../../types";

export const questions: Question[] = [
  {
    "id": "pre-ch1-1",
    "set": "pre",
    "ch": "ch1",
    "type": "single",
    "q": "Quelle loi a prévu un asile par département et organisé les placements sans consentement ?",
    "options": [
      "La loi du 30 juin 1838",
      "La circulaire du 15 mars 1960",
      "La loi du 11 février 2005",
      "La loi du 27 juin 1990"
    ],
    "answer": 0,
    "explain": "La loi de 1838 structure la psychiatrie asilaire pendant plus d’un siècle. La circulaire de 1960 crée le secteur, la loi de 1990 réforme les hospitalisations sans consentement et celle de 2005 reconnaît le handicap psychique."
  },
  {
    "id": "pre-ch1-2",
    "set": "pre",
    "ch": "ch1",
    "type": "tf",
    "q": "La politique de secteur consiste à confier à une même équipe le suivi de la population d’une zone géographique, à l’hôpital comme dans la cité.",
    "answer": 0,
    "explain": "C’est le principe de la circulaire de 1960 : continuité des soins par une même équipe, à l’hôpital et dans la cité. Le relais dans la cité, le dispensaire d’hygiène mentale, est devenu ensuite le CMP.",
    "ref": [
      "irdes"
    ]
  },
  {
    "id": "pre-ch1-3",
    "set": "pre",
    "ch": "ch1",
    "type": "single",
    "q": "D’où vient le sens actuel du mot « rétablissement » en santé mentale ?",
    "options": [
      "Des personnes concernées, à travers le mouvement des usagers et leurs récits",
      "Des laboratoires, avec l’arrivée des antipsychotiques de deuxième génération",
      "De l’OMS, dans la classification du fonctionnement de 2001",
      "Des tribunaux, après la réforme des soins sans consentement"
    ],
    "answer": 0,
    "explain": "Le rétablissement a été décrit d’abord comme une expérience vécue par des personnes concernées, comme Patricia Deegan (1988), avant d’être repris par les services (Anthony, 1993).",
    "ref": [
      "deegan1988",
      "anthony1993"
    ]
  },
  {
    "id": "pre-ch1-4",
    "set": "pre",
    "ch": "ch1",
    "type": "single",
    "q": "Quel texte organise, depuis 2019, le développement des soins de réhabilitation psychosociale dans chaque région ?",
    "options": [
      "Une instruction de la DGOS du 16 janvier 2019",
      "La loi du 11 février 2005",
      "Le décret de 2017 sur les projets territoriaux de santé mentale",
      "Une recommandation de l’OMS de 2021"
    ],
    "answer": 0,
    "explain": "L’instruction du 16 janvier 2019 prévoit des centres supports dans chaque région et une offre de proximité intégrée aux parcours.",
    "ref": [
      "dgos2019"
    ]
  },
  {
    "id": "post-ch1-1",
    "set": "post",
    "ch": "ch1",
    "type": "order",
    "q": "Remettez les objectifs du soin dans l’ordre où ils se sont ajoutés au fil de l’histoire.",
    "items": [
      "Réduire les symptômes",
      "Prévenir les rechutes",
      "Gagner en autonomie dans la vie quotidienne",
      "S’insérer socialement et professionnellement",
      "Mener une vie choisie (rétablissement personnel)"
    ],
    "explain": "Chaque marche s’ajoute aux précédentes sans les remplacer. L’ordre est historique : en pratique, on peut travailler plusieurs marches en même temps."
  },
  {
    "id": "post-ch1-2",
    "set": "post",
    "ch": "ch1",
    "type": "multi",
    "q": "Parmi ces affirmations sur la réhabilitation psychosociale, lesquelles sont justes ?",
    "options": [
      "C’est une démarche, pas un lieu",
      "Elle remplace les traitements médicamenteux",
      "Elle s’appuie sur une évaluation des capacités et des difficultés",
      "Elle peut commencer dès un premier épisode",
      "Elle est réservée aux personnes qui ne sont plus hospitalisées"
    ],
    "answer": [
      0,
      2,
      3
    ],
    "explain": "La réhabilitation complète les autres soins sans les remplacer. Elle peut commencer à l’hôpital et dès un premier épisode.",
    "ref": [
      "kane2016",
      "franckTraite"
    ]
  },
  {
    "id": "post-ch1-3",
    "set": "post",
    "ch": "ch1",
    "type": "single",
    "stem": "Dans un pays, on ferme en quelques années la moitié des lits de psychiatrie sans créer de nouvelles équipes dans la cité. On observe ensuite davantage de personnes vivant avec un trouble psychique sévère à la rue et en prison.",
    "q": "Comment appelle-t-on ce déplacement ?",
    "options": [
      "La transinstitutionnalisation",
      "La sectorisation",
      "Le rétablissement",
      "L’empowerment"
    ],
    "answer": 0,
    "explain": "Les personnes passent d’une institution à une autre (rue, prison, établissements non adaptés). Désinstitutionnaliser suppose de construire d’abord des services dans la communauté.",
    "ref": [
      "whoguidance"
    ]
  },
  {
    "id": "post-ch1-4",
    "set": "post",
    "ch": "ch1",
    "type": "match",
    "q": "Associez chaque date à l’événement correspondant.",
    "pairs": [
      [
        "1952",
        "Premiers antipsychotiques"
      ],
      [
        "1960",
        "Politique de secteur"
      ],
      [
        "2005",
        "Reconnaissance du handicap psychique"
      ],
      [
        "2016",
        "Création des projets territoriaux de santé mentale"
      ]
    ],
    "explain": "Médicaments (1952), secteur (1960), handicap psychique (2005), PTSM (2016) : quatre jalons du passage de l’asile à la cité."
  },
  {
    "id": "post-ch1-5",
    "set": "post",
    "ch": "ch1",
    "type": "tf",
    "q": "Le rétablissement personnel suppose que les symptômes aient disparu.",
    "answer": 1,
    "explain": "Non : le rétablissement personnel est un processus vécu par la personne, possible avec des symptômes. Le rétablissement clinique, lui, se définit par la rémission.",
    "ref": [
      "anthony1993",
      "slade2014"
    ]
  },
  {
    "id": "post-ch1-6",
    "set": "post",
    "ch": "ch1",
    "type": "single",
    "q": "Laquelle de ces priorités fait partie des six priorités des projets territoriaux de santé mentale ?",
    "options": [
      "L’accès des personnes à des soins somatiques adaptés",
      "La construction d’un asile par département",
      "La suppression des centres médico-psychologiques",
      "L’obligation de soins pour toute personne ayant un diagnostic"
    ],
    "answer": 0,
    "explain": "Le décret de 2017 retient notamment l’accès aux soins somatiques, le parcours sans rupture, la gestion des crises, la promotion des droits et l’action sur les déterminants sociaux.",
    "ref": [
      "decretptsm"
    ]
  },
  {
    "id": "ch1-act-1",
    "set": "act",
    "ch": "ch1",
    "type": "order",
    "q": "Remettez ces événements dans l’ordre chronologique.",
    "items": [
      "Loi sur les aliénés",
      "Premiers antipsychotiques",
      "Circulaire créant le secteur",
      "Loi reconnaissant le handicap psychique",
      "Instruction sur la réhabilitation psychosociale"
    ],
    "explain": "1838, 1952, 1960, 2005, 2019."
  },
  {
    "id": "ch1-act-2",
    "set": "act",
    "ch": "ch1",
    "type": "match",
    "q": "Associez chaque texte à ce qu’il apporte.",
    "pairs": [
      [
        "Loi du 11 février 2005",
        "Reconnaît le handicap psychique et crée les GEM"
      ],
      [
        "Loi du 26 janvier 2016",
        "Crée les projets territoriaux de santé mentale"
      ],
      [
        "Décret du 28 décembre 2016",
        "Pérennise « Un chez-soi d’abord »"
      ],
      [
        "Instruction du 16 janvier 2019",
        "Développe la réhabilitation dans chaque région"
      ]
    ],
    "explain": "Ces quatre textes forment le socle juridique de la réhabilitation psychosociale en France.",
    "ref": [
      "loi2005",
      "loi2016",
      "ucsda2016",
      "dgos2019"
    ]
  },
  {
    "id": "ch1-act-3",
    "set": "act",
    "ch": "ch1",
    "type": "single",
    "stem": "M. B., 42 ans, hospitalisé depuis huit ans, a « perdu l’habitude » de faire ses courses, de gérer son argent et de prendre les transports. L’équipe attribue ces difficultés aux symptômes négatifs.",
    "q": "Quelle hypothèse complémentaire l’histoire de la psychiatrie invite-t-elle à envisager ?",
    "options": [
      "Une partie de ces pertes vient de la vie en institution, qui ne sollicite plus ces habiletés",
      "Ces pertes montrent que M. B. ne pourra pas vivre en dehors de l’hôpital",
      "Il faut attendre la disparition des symptômes négatifs avant toute autre démarche",
      "Ces habiletés ne relèvent pas du soin"
    ],
    "answer": 0,
    "explain": "Goffman a montré combien l’institution façonne les comportements. Des mises en situation (courses, transports, budget) et un projet de logement accompagné permettent souvent de retrouver ces habiletés."
  }
];
