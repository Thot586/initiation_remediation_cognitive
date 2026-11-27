// Vérifie le contenu : syntaxe Markdown (markdown/compile.mjs) et identifiants (références, sigles, quiz, schémas, animations, liens).
// Usage : node tools/check/content.mjs ; appelé aussi par npm run build.
import { build } from "esbuild";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileContent } from "../../markdown/compile.mjs";
import { esbuildContent } from "../../scripts/content-plugin.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function checkContent() {
  const { errors, usage } = compileContent(path.join(root, "contenu"));
  const out = path.join(root, ".build", "ids.cjs");
  await build({
    entryPoints: [path.join(root, "tools/check/ids.ts")],
    outfile: out,
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty", ".woff": "empty", ".woff2": "empty", ".svg": "text" },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [esbuildContent(root)],
    logLevel: "error"
  });
  const { ids } = createRequire(import.meta.url)(out);
  const has = (list) => new Set(list);
  const refs = has(ids.refs), terms = has(ids.terms), quizzes = has(ids.quizzes), questions = has(ids.questions);
  const scenarios = has(ids.scenarios), figures = has(ids.figures), animations = has(ids.animations), routes = has(ids.routes);
  for (const r of usage.refs) if (!refs.has(r)) errors.push(`référence inconnue : [@${r}]`);
  for (const t of usage.terms) if (!terms.has(t.k)) errors.push(`${t.where} : sigle absent du glossaire : ${t.k}`);
  for (const q of usage.quizzes) if (!quizzes.has(q.id)) errors.push(`${q.where} : quiz inconnu : ${q.id}`);
  for (const a of usage.activities) if (!questions.has(a.id)) errors.push(`${a.where} : activité inconnue : ${a.id}`);
  for (const s of usage.scenarios) if (!scenarios.has(s.id)) errors.push(`${s.where} : cas interactif inconnu : ${s.id}`);
  for (const f of usage.figures) if (!figures.has(f.id)) errors.push(`${f.where} : schéma inconnu : ${f.id} (src/illustrations/schemas)`);
  for (const a of usage.animations) if (!animations.has(a.id)) errors.push(`${a.where} : animation inconnue : ${a.id} (src/illustrations/animations)`);
  for (const l of usage.links) {
    const id = l.to.split("#")[0];
    if (!routes.has(id)) errors.push(`${l.where} : lien vers une page inconnue : ${l.to}`);
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = await checkContent();
  if (errors.length) {
    console.error(`${errors.length} problème(s) dans le contenu :\n` + errors.map((e) => "  " + e).join("\n"));
    process.exit(1);
  }
  console.log("Contenu vérifié : aucune erreur.");
}
