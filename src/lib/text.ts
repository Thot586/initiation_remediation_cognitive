/** Utilitaires de texte : normalisation pour la recherche, pourcentages, dates. */

export const stripTags = (html: string) => html.replace(/<[^>]+>/g, "");

/** Minuscules sans accents, pour comparer des textes. */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/\s+/g, " ");

export const pct = (x: number) => Math.round(x * 100);

const NN = " ";
/** Pourcentage typographié à la française : « 72 % ». */
export const pctLabel = (x: number) => `${pct(x)}${NN}%`;

/** Virgule décimale : 0,29 */
export const frNumber = (x: number, digits = 2) => x.toFixed(digits).replace(".", ",");

export const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export const dateLong = (t: number) =>
  new Date(t).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

export const dateShort = (t: number) => new Date(t).toLocaleDateString("fr-FR");

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** Typographie française : espaces fines insécables avant ; : ! ? » et après « (comme le contenu Markdown). */
export const frTypo = (t: string) =>
  t
    .replace(/(?<=\S) ([;:!?»])/g, "\u202F$1")
    .replace(/« /g, "«\u202F")
    .replace(/(\d) %/g, "$1\u202F%")
    .replace(/'/g, "’");
