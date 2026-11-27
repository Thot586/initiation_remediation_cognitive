// Schémas appelés depuis le contenu par :::figure{#identifiant}.
import type { ComponentType } from "react";
import { CarteProgrammes } from "./carte-programmes";
import { ChargesCognitives } from "./charges-cognitives";
import { Chime } from "./chime";
import { CinqEpoques } from "./cinq-epoques";
import { CourbeZ } from "./courbe-z";
import { DeciderEnsemble } from "./decider-ensemble";
import { DixEtapes } from "./dix-etapes";
import { EcartType } from "./ecart-type";
import { DeLaCognitionAuFonctionnement } from "./de-la-cognition-au-fonctionnement";
import { EscalierDesObjectifsDuSoin } from "./escalier-des-objectifs-du-soin";
import { LesCinqTempsDUneSeanceDeRemediation } from "./les-cinq-temps-d-une-seance-de-remediation";
import { LesQuatreIngredientsDeLaRemediationCognitive } from "./les-quatre-ingredients-de-la-remediation-cognitive";
import { LesTroisEnsemblesDeLaCognition } from "./les-trois-ensembles-de-la-cognition";
import { LeModeleDeLaClassificationInternationaleDuFonctionnement } from "./le-modele-de-la-classification-internationale-du-fonctionnement";
import { LignePsi } from "./ligne-psi";
import { MetaNeurocognition } from "./meta-neurocognition";
import { NiveauxPreuve } from "./niveaux-preuve";
import { OccupationD2 } from "./occupation-d2";
import { QuatreDimensions } from "./quatre-dimensions";
import { QuatreVolets } from "./quatre-volets";
import { RestaurerCompenserAmenager } from "./restaurer-compenser-amenager";
import { Stigmatisation } from "./stigmatisation";
import { Transfert } from "./transfert";
import { TroisMots } from "./trois-mots";
import { TroisNiveauxEvaluation } from "./trois-niveaux-evaluation";

export const schemas: Record<string, ComponentType> = {
  "escalier-des-objectifs-du-soin": EscalierDesObjectifsDuSoin,
  "le-modele-de-la-classification-internationale-du-fonctionnement": LeModeleDeLaClassificationInternationaleDuFonctionnement,
  "de-la-cognition-au-fonctionnement": DeLaCognitionAuFonctionnement,
  "les-trois-ensembles-de-la-cognition": LesTroisEnsemblesDeLaCognition,
  "les-quatre-ingredients-de-la-remediation-cognitive": LesQuatreIngredientsDeLaRemediationCognitive,
  "les-cinq-temps-d-une-seance-de-remediation": LesCinqTempsDUneSeanceDeRemediation,
  "trois-mots": TroisMots,
  chime: Chime,
  "cinq-epoques": CinqEpoques,
  "decider-ensemble": DeciderEnsemble,
  "charges-cognitives": ChargesCognitives,
  "occupation-d2": OccupationD2,
  "quatre-dimensions": QuatreDimensions,
  "ligne-psi": LignePsi,
  "quatre-volets": QuatreVolets,
  "niveaux-preuve": NiveauxPreuve,
  stigmatisation: Stigmatisation,
  "ecart-type": EcartType,
  "restaurer-compenser-amenager": RestaurerCompenserAmenager,
  transfert: Transfert,
  "carte-programmes": CarteProgrammes,
  "meta-neurocognition": MetaNeurocognition,
  "trois-niveaux-evaluation": TroisNiveauxEvaluation,
  "courbe-z": CourbeZ,
  "dix-etapes": DixEtapes
};
