/* Forme de publication.json, le fichier que le portail sert avec les versions en ligne. Tout ce qui vient du réseau ou
   du navigateur passe par ici : ce qui n'a pas la forme attendue est ignoré. Aucun import : les essais le lisent seul. */

export const LANGUES = [
  { code: "fr-MG", nom: "Madagascar" },
  { code: "mg", nom: "Malagasy" }
] as const;
export type Langue = (typeof LANGUES)[number]["code"];

export interface VersionEnLigne {
  langue: Langue;
  auteur: string;
  relecteur: string;
  date: string;
  /** Clé du texte d'origine → texte adapté. */
  textes: Record<string, string>;
}
/** Identifiant de fiche → versions en ligne, dans l'ordre de LANGUES. */
export type Fiches = Record<string, VersionEnLigne[]>;

const TEXTE_MAX = 5000;
const NOM_MAX = 200;

const objet = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const nom = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && v.length <= NOM_MAX;
/** Une date qui existe, au format AAAA-MM-JJ. */
const jour = (v: unknown): v is string => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};

function version(v: unknown): VersionEnLigne | null {
  if (!objet(v)) return null;
  const langue = LANGUES.find((l) => l.code === v.langue)?.code;
  if (!langue || !nom(v.auteur) || !nom(v.relecteur) || !jour(v.date) || !objet(v.textes)) return null;
  const textes = Object.entries(v.textes).filter((e): e is [string, string] => {
    const [cle, t] = e;
    return /^[0-9a-f]{16}$/.test(cle) && typeof t === "string" && t.trim() !== "" && [...t].length <= TEXTE_MAX;
  });
  return textes.length ? { langue, auteur: v.auteur, relecteur: v.relecteur, date: v.date, textes: Object.fromEntries(textes) } : null;
}

/** Rend les versions, ou null si le fichier entier n'est pas celui attendu. */
export function lirePublication(data: unknown): Fiches | null {
  if (!objet(data) || data.format !== 1 || data.cours !== "remediation-cognitive" || data.pays !== "madagascar" || !objet(data.fiches)) return null;
  return Object.fromEntries(
    Object.entries(data.fiches).flatMap(([id, liste]) => {
      if (!/^[a-z0-9][a-z0-9_-]{0,79}$/.test(id) || !Array.isArray(liste)) return [];
      const lues = liste.map(version);
      // Une version par langue au plus : la première gagne.
      const versions = LANGUES.flatMap((l) => lues.find((v) => v?.langue === l.code) ?? []);
      return versions.length ? [[id, versions]] : [];
    })
  );
}
