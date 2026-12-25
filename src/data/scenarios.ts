// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.
import type { Scenario } from "../types";

export const scenarios: Record<string, Scenario> = {
  "thomas": {
    "title": "Thomas, 23 ans",
    "start": "s1",
    "end": "end",
    "nodes": {
      "s1": {
        "step": "Premier entretien",
        "text": "<p>Thomas sort d’une première hospitalisation pour un épisode psychotique. Il vous dit : « Je veux reprendre mes études de graphisme en septembre. »</p>",
        "choices": [
          {
            "t": "« Il est trop tôt pour y penser ; concentrons-nous d’abord sur le traitement. »",
            "q": "bad",
            "fb": "Différer le projet par principe laisse entendre qu’il n’est pas réaliste et peut éteindre l’espoir. Le traitement et le projet peuvent avancer ensemble.",
            "next": "s2"
          },
          {
            "t": "« Qu’est-ce qui vous plaît dans le graphisme ? Qu’est-ce qui vous aiderait à reprendre en septembre ? »",
            "q": "best",
            "fb": "Vous partez de ce qui compte pour Thomas et ouvrez la discussion sur les moyens : c’est le point de départ d’un plan co-construit.",
            "next": "s2"
          },
          {
            "t": "« Très bien, je vous inscris à l’atelier d’ergothérapie du mardi. »",
            "q": "ok",
            "fb": "L’intention est bonne, mais la décision est prise à sa place et sans lien explicite avec son projet.",
            "next": "s2"
          }
        ]
      },
      "s2": {
        "step": "Le traitement",
        "text": "<p>Thomas ajoute : « Je ne veux plus de mon traitement. Il me ralentit, je ne pourrai jamais suivre les cours comme ça. »</p>",
        "choices": [
          {
            "t": "Lui rappeler que l’arrêt l’expose à une rechute et qu’il doit le prendre.",
            "q": "bad",
            "fb": "Informer sur le risque est nécessaire, mais sous forme d’injonction, cela ferme le dialogue et expose à un arrêt en cachette.",
            "next": "s3"
          },
          {
            "t": "Explorer ce qui le gêne, partager ce que l’on sait des bénéfices et des risques, chercher ensemble des options (dose, horaire, autre molécule).",
            "q": "best",
            "fb": "C’est une décision partagée : son objectif (rester vif pour ses études) et votre expertise sont mis en commun.",
            "next": "s3"
          },
          {
            "t": "Réduire la dose tout de suite pour le rassurer.",
            "q": "ok",
            "fb": "Ajuster peut être une bonne option, mais pas avant d’avoir exploré la gêne, évalué le risque et convenu d’un suivi.",
            "next": "s3"
          }
        ]
      },
      "s3": {
        "step": "Anticiper",
        "text": "<p>Informé que la rechute est plus probable s’il baisse le traitement dans l’année qui suit un premier épisode, Thomas choisit avec son psychiatre d’essayer une dose un peu plus faible, avec un suivi rapproché. Que proposer pour la suite ?</p>",
        "choices": [
          {
            "t": "Rédiger avec lui un plan de crise (signes d’alerte, personnes à prévenir, ce qui aide) et lui proposer de rencontrer un pair-aidant.",
            "q": "best",
            "fb": "Anticiper ensemble renforce son pouvoir d’agir ; le pair-aidant apporte un modèle d’espoir.",
            "next": "end"
          },
          {
            "t": "Demander à ses parents de surveiller qu’il prend bien son traitement.",
            "q": "ok",
            "fb": "Associer les proches peut aider, mais avec son accord et en le laissant au centre des décisions.",
            "next": "end"
          },
          {
            "t": "Programmer une hospitalisation préventive en août.",
            "q": "bad",
            "fb": "Rien ne la justifie cliniquement ; ce serait contraire à la décision qui vient d’être prise ensemble.",
            "next": "end"
          }
        ]
      },
      "end": {
        "end": true,
        "text": "<p>Partir des objectifs de la personne, décider ensemble, anticiper : la posture orientée rétablissement n’exclut ni l’information sur les risques ni l’expertise médicale. Elle les met au service du projet de la personne.</p>"
      }
    }
  },
  "lina": {
    "title": "Lina, 31 ans",
    "start": "s1",
    "end": "end",
    "nodes": {
      "s1": {
        "step": "L’indication",
        "text": "<p>Lina vit avec une schizophrénie stabilisée depuis trois ans. Ancienne assistante administrative, elle souhaite retravailler. Elle se plaint d’oublis et de lenteur ; elle a abandonné un stage l’an dernier car elle « n’arrivait pas à suivre ». Que proposez-vous d’abord ?</p>",
        "choices": [
          {
            "t": "Un bilan neuropsychologique et une évaluation des répercussions fonctionnelles (ERF), en lien avec son projet professionnel.",
            "q": "best",
            "fb": "On objective les difficultés et on les relie à son objectif. La plainte seule ne suffit pas à choisir une cible.",
            "next": "s2"
          },
          {
            "t": "Un programme de remédiation de la mémoire, sans attendre.",
            "q": "ok",
            "fb": "Sans bilan, on risque de viser la mauvaise fonction et de passer à côté de ses ressources.",
            "next": "s2"
          },
          {
            "t": "D’attendre d’aller mieux avant de penser à l’emploi.",
            "q": "bad",
            "fb": "Rien ne justifie d’attendre : emploi accompagné et remédiation cognitive peuvent avancer ensemble.",
            "next": "s2"
          }
        ]
      },
      "s2": {
        "step": "Le choix du programme",
        "text": "<p>Le bilan montre une vitesse de traitement et une mémoire de travail basses, une mémoire verbale fragile et un raisonnement dans la norme. À l’ERF, Lina décrit des oublis de consignes orales et du mal à suivre une conversation dans le bruit. Quel programme proposer ?</p>",
        "choices": [
          {
            "t": "RECOS, avec des modules choisis selon ce profil et des objectifs liés au travail.",
            "q": "best",
            "fb": "Un programme individualisé permet de cibler les fonctions altérées qui retentissent au quotidien.",
            "next": "s3"
          },
          {
            "t": "Un programme de cognition sociale.",
            "q": "ok",
            "fb": "Rien dans le bilan ni dans l’ERF n’oriente pour l’instant vers la cognition sociale.",
            "next": "s3"
          },
          {
            "t": "Des exercices sur ordinateur à faire seule chez elle.",
            "q": "bad",
            "fb": "Sans thérapeute ni travail sur les stratégies, les effets sont moindres.",
            "next": "s3"
          }
        ]
      },
      "s3": {
        "step": "La tâche à domicile",
        "text": "<p>Après une séance consacrée à la mémoire verbale et à la prise de notes, quelle tâche à domicile proposer ?</p>",
        "choices": [
          {
            "t": "Pendant un appel à sa mutuelle, noter les informations importantes avec la stratégie travaillée, puis relire pour vérifier.",
            "q": "best",
            "fb": "Écologique, réalisable et liée à son objectif (les consignes orales) : une bonne tâche à domicile.",
            "next": "s4"
          },
          {
            "t": "Refaire chez elle les exercices papier faits en séance.",
            "q": "ok",
            "fb": "Utile pour s’entraîner, mais le passage à la vie réelle reste à faire.",
            "next": "s4"
          },
          {
            "t": "Apprendre une liste de vingt mots pour la semaine suivante.",
            "q": "bad",
            "fb": "Trop éloigné de sa vie, sans stratégie explicite : peu de transfert et un risque d’échec.",
            "next": "s4"
          }
        ]
      },
      "s4": {
        "step": "Une nouvelle difficulté",
        "text": "<p>Lina a commencé un emploi accompagné. Les tâches se passent bien, mais elle confie : « En réunion, tout le monde rit et je ne comprends pas pourquoi. Je crois qu’on se moque de moi. »</p>",
        "choices": [
          {
            "t": "Proposer une ERF-CS et, selon les résultats, un programme de cognition sociale comme RC2S.",
            "q": "best",
            "fb": "Une nouvelle plainte, sociale cette fois : on l’évalue spécifiquement avant de choisir un programme.",
            "next": "end"
          },
          {
            "t": "Lui conseiller d’éviter les réunions.",
            "q": "ok",
            "fb": "L’évitement soulage à court terme mais isole et peut fragiliser l’emploi.",
            "next": "end"
          },
          {
            "t": "Y voir des idées délirantes et augmenter le traitement.",
            "q": "bad",
            "fb": "Rien n’évoque une rechute : il s’agit plus probablement d’une difficulté à comprendre l’humour et les intentions.",
            "next": "end"
          }
        ]
      },
      "end": {
        "end": true,
        "text": "<p>La remédiation cognitive s’inscrit dans le projet de Lina : bilan, objectifs fonctionnels, programme ciblé, transfert, puis nouvelle évaluation quand une difficulté différente apparaît.</p>"
      }
    }
  },
  "marc": {
    "title": "Marc, 35 ans",
    "start": "s1",
    "end": "end",
    "nodes": {
      "s1": {
        "step": "Observer",
        "text": "<p>Marc vit en foyer depuis dix ans et veut emménager dans un appartement. En atelier cuisine, il commence plusieurs choses à la fois, oublie des étapes et s’énerve quand un ingrédient manque. Quelle fonction semble principalement en cause ?</p>",
        "choices": [
          {
            "t": "Les fonctions exécutives : planification et flexibilité.",
            "q": "best",
            "fb": "Organiser les étapes et s’adapter à un imprévu relèvent des fonctions exécutives. Le bilan le confirmera.",
            "next": "s2"
          },
          {
            "t": "La mémoire épisodique.",
            "q": "ok",
            "fb": "Des oublis d’étapes peuvent y faire penser, mais la désorganisation et la difficulté face à l’imprévu évoquent d’abord les fonctions exécutives.",
            "next": "s2"
          },
          {
            "t": "La cognition sociale.",
            "q": "bad",
            "fb": "La situation décrite ne met pas en jeu la compréhension des autres.",
            "next": "s2"
          }
        ]
      },
      "s2": {
        "step": "Choisir",
        "text": "<p>Le bilan confirme des difficultés de planification et de flexibilité, avec une bonne mémoire verbale. Que proposer ?</p>",
        "choices": [
          {
            "t": "Le CRT, qui comporte un module de planification, associé à des mises en situation avec l’ergothérapeute.",
            "q": "best",
            "fb": "Le programme cible les fonctions en cause, et les mises en situation préparent le transfert vers son projet de logement.",
            "next": "s3"
          },
          {
            "t": "Un groupe d’entraînement métacognitif.",
            "q": "ok",
            "fb": "Le MCT vise les biais de raisonnement liés aux idées délirantes, ce qui n’est pas la difficulté de Marc.",
            "next": "s3"
          },
          {
            "t": "Rien pour l’instant : il faut d’abord qu’il emménage.",
            "q": "bad",
            "fb": "Préparer le projet est justement l’occasion de travailler ces difficultés.",
            "next": "s3"
          }
        ]
      },
      "s3": {
        "step": "En séance",
        "text": "<p>Marc échoue trois fois de suite à un exercice de planification et dit : « Je suis nul. »</p>",
        "choices": [
          {
            "t": "Simplifier l’exercice et le guider pas à pas pour qu’il réussisse, puis augmenter progressivement la difficulté.",
            "q": "best",
            "fb": "Apprentissage sans erreur et estompage des aides : la réussite entretient la motivation et évite de mémoriser des erreurs.",
            "next": "s4"
          },
          {
            "t": "Passer à un autre exercice sans en parler.",
            "q": "ok",
            "fb": "Cela évite l’échec immédiat, mais on manque l’occasion de travailler la stratégie et le vécu de l’échec.",
            "next": "s4"
          },
          {
            "t": "Lui faire recommencer le même exercice jusqu’à ce qu’il réussisse seul.",
            "q": "bad",
            "fb": "La répétition de l’échec renforce le découragement et les erreurs.",
            "next": "s4"
          }
        ]
      },
      "s4": {
        "step": "Transférer",
        "text": "<p>Quelle tâche à domicile proposer à Marc ?</p>",
        "choices": [
          {
            "t": "Préparer un plat simple au foyer avec une fiche recette découpée en étapes et une liste d’ingrédients vérifiée la veille, puis en parler en séance.",
            "q": "best",
            "fb": "Écologique, progressive, avec une stratégie explicite : elle prépare directement la vie en appartement.",
            "next": "end"
          },
          {
            "t": "Regarder une émission de cuisine.",
            "q": "ok",
            "fb": "Peut susciter l’envie, mais ne met pas en œuvre la stratégie.",
            "next": "end"
          },
          {
            "t": "Organiser seul un repas pour dix personnes.",
            "q": "bad",
            "fb": "Beaucoup trop difficile à ce stade : risque d’échec et de découragement.",
            "next": "end"
          }
        ]
      },
      "end": {
        "end": true,
        "text": "<p>Pour Marc, la remédiation cognitive sert un projet concret, le logement. Les exercices ciblent les fonctions en cause, l’apprentissage sans erreur protège la motivation et les mises en situation préparent le transfert.</p>"
      }
    }
  },
  "yanis": {
    "title": "Yanis, 24 ans",
    "start": "s1",
    "end": "end",
    "nodes": {
      "s1": {
        "step": "Comprendre",
        "text": "<p>Yanis a fait un premier épisode psychotique il y a un an. Les hallucinations ont disparu, mais il reste méfiant : il pense que les gens dans le bus parlent de lui, et il a arrêté ses études de commerce. Quelle difficulté explorer, maintenant que l’épisode aigu est passé ?</p>",
        "choices": [
          {
            "t": "Un biais d’attribution hostile et un saut aux conclusions, avec un bilan de cognition sociale et l’ERF-CS.",
            "q": "best",
            "fb": "Ces biais entretiennent la méfiance et l’isolement ; on les évalue avant de choisir un programme.",
            "next": "s2"
          },
          {
            "t": "Une baisse de la vitesse de traitement.",
            "q": "ok",
            "fb": "C’est possible et le bilan le dira, mais ce n’est pas ce que la situation évoque en premier.",
            "next": "s2"
          },
          {
            "t": "Une simple timidité, sans intérêt clinique.",
            "q": "bad",
            "fb": "La méfiance et l’arrêt des études ont un impact majeur sur sa vie : cela mérite une évaluation.",
            "next": "s2"
          }
        ]
      },
      "s2": {
        "step": "Choisir",
        "text": "<p>À l’ERF-CS, Yanis répond oui aux items sur l’hostilité perçue chez des inconnus et sur l’impression d’agacer les autres, avec une fréquence et une pénibilité élevées. Que proposer ?</p>",
        "choices": [
          {
            "t": "Un groupe d’entraînement métacognitif (MCT), puis si besoin un programme individualisé de cognition sociale comme RC2S.",
            "q": "best",
            "fb": "Le MCT agit sur les biais de raisonnement ; RC2S permet ensuite de travailler ses difficultés sociales propres.",
            "next": "s3"
          },
          {
            "t": "Un entraînement des compétences sociales seul.",
            "q": "ok",
            "fb": "Utile pour les habiletés, mais il ne cible pas directement les biais d’interprétation.",
            "next": "s3"
          },
          {
            "t": "Lui démontrer point par point que ses idées sont fausses.",
            "q": "bad",
            "fb": "La confrontation directe renforce souvent la conviction et abîme l’alliance.",
            "next": "s3"
          }
        ]
      },
      "s3": {
        "step": "En groupe",
        "text": "<p>Lors d’un exercice, Yanis conclut très vite à partir d’un seul indice et se dit sûr de lui à 100 %. Que faites-vous ?</p>",
        "choices": [
          {
            "t": "L’inviter à envisager d’autres explications et à rassembler plus d’indices avant de conclure, sans le contredire frontalement.",
            "q": "best",
            "fb": "C’est le cœur de la démarche métacognitive : prendre conscience du biais en l’expérimentant, sans se sentir jugé.",
            "next": "s4"
          },
          {
            "t": "Donner la bonne réponse pour gagner du temps.",
            "q": "ok",
            "fb": "On perd l’occasion d’apprendre à ralentir et à douter de façon constructive.",
            "next": "s4"
          },
          {
            "t": "Faire remarquer devant le groupe qu’il se trompe souvent.",
            "q": "bad",
            "fb": "Humiliant et contre-productif : la sécurité dans le groupe est une condition de l’apprentissage.",
            "next": "s4"
          }
        ]
      },
      "s4": {
        "step": "Le projet",
        "text": "<p>Yanis aimerait reprendre ses études en septembre. Que retenir pour son PSI ?</p>",
        "choices": [
          {
            "t": "Son objectif avec ses mots (« reprendre ma deuxième année en septembre »), un soutien aux études, et une tâche à domicile : prendre le bus en notant faits et interprétations.",
            "q": "best",
            "fb": "Les programmes servent son projet, et la tâche à domicile relie directement le travail en séance à la situation qui le gêne.",
            "next": "end"
          },
          {
            "t": "Attendre la fin des programmes pour en parler.",
            "q": "ok",
            "fb": "Mieux vaut relier dès maintenant la remédiation au projet : c’est un moteur de motivation.",
            "next": "end"
          },
          {
            "t": "Lui déconseiller de reprendre ses études.",
            "q": "bad",
            "fb": "Rien ne le justifie : c’est l’objectif de Yanis, et il est atteignable avec du soutien.",
            "next": "end"
          }
        ]
      },
      "end": {
        "end": true,
        "text": "<p>Chez Yanis, la remédiation vise des biais d’interprétation qui entretiennent la méfiance. On les aborde par l’expérience et le questionnement, jamais par la confrontation, et toujours au service de son projet d’études.</p>"
      }
    }
  }
};
