// Animations appelées depuis le contenu par :::animation{#identifiant} ou ::animation{#identifiant}.
import { aQuoiBon } from "./a-quoi-bon";
import { asileCite } from "./asile-cite";
import { besoinOutil } from "./besoin-outil";
import { decroissanceHyperbolique } from "./decroissance-hyperbolique";
import { estompage } from "./estompage";
import { lireProfil } from "./lire-profil";
import { parcours } from "./parcours";
import { recosModules } from "./recos-modules";
import { seance } from "./seance";
import { stadesRetablissement } from "./stades-retablissement";
import { tacheQuotidienne } from "./tache-quotidienne";
import { tailleEffet } from "./taille-effet";
import type { Scene } from "./types";

export const scenes: Record<string, Scene> = Object.fromEntries(
  [asileCite, stadesRetablissement, parcours, besoinOutil, aQuoiBon, decroissanceHyperbolique, tacheQuotidienne, estompage, recosModules, tailleEffet, lireProfil, seance].map((s) => [s.id, s])
);
