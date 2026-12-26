// Typographie française, au même endroit pour la compilation du contenu et pour l'affichage (src/lib/jsx.ts).

const NN = "\u202F"; // espace fine insécable
const WJ = "\u2060"; // gluon : pas de coupure de ligne à cet endroit
/** Trait d'union des inversions : « pèse-t-il », « peut-on », « est-ce ». */
const INVERSION = /(?<=\p{L})-(?=(?:t-)?(?:ils?|elles?|on|je|tu|nous|vous|ce)(?![\p{L}\p{M}-]))/giu;

/** Espaces insécables avant ; : ! ? », après «, avant % et entre groupes de trois chiffres ; inversions non coupées. */
export function typo(t) {
  return t
    .replace(/^ ([;:!?»])/, NN + "$1")
    .replace(/(?<=\S) ([;:!?»])/g, NN + "$1")
    .replaceAll("« ", "«" + NN)
    .replace(/(\d) %/g, "$1" + NN + "%")
    .replace(/(\d) (?=\d{3}(?![\p{L}\p{N}_]))/gu, "$1" + NN)
    .replace(INVERSION, WJ + "-" + WJ)
    .replace(/'/g, "’");
}
