// Les modules du socle sont en JavaScript, sans types : ce que le cours emploie est déclaré ici.
declare module "*/vendor/socle/barre.js" {
  /** Suit la barre fixe, écrit --barre-haut et --barre-place, et rend la fonction qui arrête. */
  export function suisLaBarre(barre: HTMLElement): () => void;
}
declare module "*/vendor/socle/naviguer.js" {
  /** Le geste « retour » du téléphone et Échap appellent `ferme`. Rend la fonction qui arrête. */
  export function quandOnFerme(ferme: () => void): () => void;
}
