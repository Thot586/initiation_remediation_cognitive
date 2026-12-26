// Empreinte d'une fiche, à recopier dans l'en-tête de son adaptation.
// Usage : node tools/check/empreinte.mjs <id-fiche>
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileContent } from "../../markdown/compile.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const id = process.argv[2];
const hash = compileContent(path.join(root, "contenu")).hashes.get(id);
if (!hash) {
  console.error(id ? `Aucune fiche « ${id} » dans le cours.` : "Usage : node tools/check/empreinte.mjs <id-fiche>");
  process.exit(1);
}
console.log(hash);
