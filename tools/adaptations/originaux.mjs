// Fabrique originaux.json : les textes d'origine du cours, que l'atelier du portail montre aux collègues.
// Usage : node tools/adaptations/originaux.mjs <sortie>
// La sortie est copiée dans le portail (adaptations/originaux.json). Mêmes entrées, même fichier.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileContent, plain } from "../../markdown/compile.mjs";
import { OUTILS } from "../../markdown/donnees.mjs";
import { normaliser, textesDe } from "../../markdown/textes.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Cartes d'outils d'un contenu, dans l'ordre. */
function cartes(nodes, out = []) {
  for (const n of nodes) {
    if (typeof n === "string") continue;
    if (n.k === "ToolCard") out.push(n);
    else if (n.c) cartes(n.c, out);
  }
  return out;
}

export async function originaux(dir = path.join(root, "contenu")) {
  const { content, errors } = compileContent(dir);
  if (errors.length) throw new Error(errors.join("\n"));
  const lire = async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8"));
  const [madagascar, outils] = await Promise.all([lire("madagascar.json"), lire("outils.json")]);
  const libres = new Set(outils.filter((o) => o.droits === "libre").map((o) => o.id));

  const lignes = madagascar.groupes.flatMap((g) =>
    g.lignes.map((l) => ({
      id: l.id,
      nom: normaliser(l.nom),
      texte: normaliser(l.texte),
      groupe: normaliser(g.titre),
      fiche: l.fiche,
      accord: (l.outils ?? []).some((id) => !libres.has(id))
    }))
  );
  const fiches = Object.values(content.chapters).flatMap((ch) => {
    const fiche = (id, titre, corps) => ({ id, titre: normaliser(titre), chapitre: Number(ch.id.slice(2)), nom_du_chapitre: normaliser(ch.plan.nom), textes: textesDe(corps) });
    return ch.plan.groupes
      .flatMap((g) => g.fiches)
      .flatMap((f) => [...(f.id === OUTILS ? [] : [fiche(f.id, f.titre, f.corps)]), ...cartes(f.corps).map((c) => fiche(c.p.id, plain(c.p.name.$), c.c ?? []))]);
  });
  return { format: 1, cours: "remediation-cognitive", pays: "madagascar", lignes, fiches };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sortie = process.argv[2];
  if (!sortie) {
    console.error("Usage : node tools/adaptations/originaux.mjs <sortie>");
    process.exit(1);
  }
  const data = await originaux();
  await writeFile(sortie, JSON.stringify(data, null, 2) + "\n");
  console.log(`${sortie} : ${data.lignes.length} lignes, ${data.fiches.length} fiches, ${data.fiches.reduce((n, f) => n + f.textes.length, 0)} textes.`);
}
