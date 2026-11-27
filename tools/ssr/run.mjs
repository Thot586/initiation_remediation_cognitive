// Construit et exécute un script TSX dans Node (rendu serveur), avec le contenu Markdown compilé.
import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esbuildContent } from "../../scripts/content-plugin.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const entry = process.argv[2];
const outfile = path.join(root, ".build", path.basename(entry).replace(/\.tsx?$/, ".cjs"));
await build({
  entryPoints: [path.resolve(entry)],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile,
  jsx: "automatic",
  loader: { ".woff": "dataurl", ".woff2": "dataurl", ".css": "empty", ".svg": "text" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [esbuildContent(root)],
  logLevel: "error"
});
await import(outfile);
