// Adaptations d'une fiche à un pays : contenu/adaptations/<pays>/<id-fiche>.md (voir le LISEZMOI du dossier).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

export const PAYS = ["madagascar"];
const ETATS = ["brouillon", "a-relire", "publiee"];

/** Empreinte de la source Markdown d'une fiche : elle change dès que le texte d'origine change. */
export function empreinte(source) {
  const text = source.replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "").trim();
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

/** Fichiers d'adaptation présents, par identifiant de fiche. */
export function listAdaptations(root) {
  const byId = new Map();
  for (const pays of PAYS) {
    const dir = path.join(root, "adaptations", pays);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md") && x !== "LISEZMOI.md").sort()) {
      const id = f.replace(/\.md$/, "");
      byId.set(id, [...(byId.get(id) ?? []), { pays, file: path.join(dir, f) }]);
    }
  }
  return byId;
}

/** Lit un fichier d'adaptation et contrôle son en-tête. */
export function readAdaptation(file, readFront, where, errors) {
  const { front, body } = readFront(readFileSync(file, "utf8"));
  for (const k of ["langue", "auteur", "date", "etat", "empreinte"]) if (!front[k]) errors.push(`${where} : en-tête « ${k} » manquant`);
  if (front.etat && !ETATS.includes(front.etat)) errors.push(`${where} : etat « ${front.etat} » (${ETATS.join(", ")})`);
  if (front.date && !/^\d{4}-\d{2}-\d{2}$/.test(front.date)) errors.push(`${where} : date au format AAAA-MM-JJ`);
  // Le site l'écrit dans l'attribut « lang » : un code, pas un nom de langue.
  if (front.langue && !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(front.langue)) errors.push(`${where} : langue en code (fr, fr-MG, mg)`);
  return { front, body };
}
