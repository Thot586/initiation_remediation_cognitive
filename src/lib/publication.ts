/* Les versions en ligne : une seule demande au portail par page, sans témoin, 3 secondes au plus. La dernière réponse
   bonne reste dans le navigateur et sert quand le portail ne répond pas. La version choisie vaut pour toutes les fiches. */
import { useSyncExternalStore } from "react";
import { lirePublication, type Fiches, type Langue, type VersionEnLigne } from "./publication-forme";

/** Adresse des essais, posée à la construction (RC_ADAPTATIONS, voir scripts/build.mjs). */
declare const __RC_ADAPTATIONS__: string | undefined;
const ADRESSE = (typeof __RC_ADAPTATIONS__ === "string" && __RC_ADAPTATIONS__) || "https://espace.fenohasina.fr/adaptations/publication.json";
const DELAI = 3000;
const GARDE = "rc-adaptations";
const GARDE_CHOIX = "rc-version";

export type Choix = Langue | "origine";

const lire = (cle: string) => {
  try {
    return window.localStorage.getItem(cle);
  } catch {
    return null;
  }
};
const ecrire = (cle: string, v: string) => {
  try {
    window.localStorage.setItem(cle, v);
  } catch {
    /* stockage indisponible : rien n'est gardé d'une page à l'autre */
  }
};

const VIDE: Fiches = {};
const AUCUNE: VersionEnLigne[] = [];
let fiches = VIDE;
let choix: Choix | null = null;
let demandee = false;
const abonnes = new Set<() => void>();
const prevenir = () => abonnes.forEach((f) => f());
const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};

/** Versions d'une fiche (Safari 15 ne connaît pas Object.hasOwn). */
export const versionsDe = (toutes: Fiches, id: string): VersionEnLigne[] | undefined => (Object.prototype.hasOwnProperty.call(toutes, id) ? toutes[id] : undefined);

const gardee = () => {
  try {
    return lirePublication(JSON.parse(lire(GARDE) ?? "null"));
  } catch {
    return null;
  }
};

async function demander() {
  let recues: Fiches | null = null;
  const arret = new AbortController();
  const minuterie = window.setTimeout(() => arret.abort(), DELAI);
  try {
    const reponse = await fetch(ADRESSE, { credentials: "omit", referrerPolicy: "no-referrer", signal: arret.signal });
    if (reponse.ok) recues = lirePublication(await reponse.json());
  } catch {
    /* portail absent, trop lent ou réponse illisible */
  } finally {
    window.clearTimeout(minuterie);
  }
  if (recues) ecrire(GARDE, JSON.stringify({ format: 1, cours: "remediation-cognitive", pays: "madagascar", fiches: recues }));
  else recues = gardee();
  if (!recues) return;
  fiches = recues;
  prevenir();
}

export function demanderPublication() {
  if (demandee) return;
  demandee = true;
  void demander();
}

export const choixActuel = (): Choix => {
  if (!choix) {
    const v = lire(GARDE_CHOIX);
    choix = v === "fr-MG" || v === "mg" ? v : "origine";
  }
  return choix;
};

export function choisir(v: Choix) {
  choix = v;
  ecrire(GARDE_CHOIX, v);
  prevenir();
}

/* La page écrite à la construction n'a ni version ni choix : React reprend d'abord cet état, puis celui du navigateur. */
export const usePublication = () => useSyncExternalStore(abonner, () => fiches, () => VIDE);
export const useVersions = (id: string) =>
  useSyncExternalStore(abonner, () => versionsDe(fiches, id) ?? AUCUNE, () => AUCUNE);
export const useChoix = () => useSyncExternalStore(abonner, choixActuel, (): Choix => "origine");
