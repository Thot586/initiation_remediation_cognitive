// Vérifie le contenu : syntaxe Markdown, plan des chapitres et adaptations (markdown/compile.mjs), forme des données,
// identifiants (références, sigles, quiz, schémas, animations, liens), images des pièces et tirets cadratins.
// Usage : node tools/check/content.mjs ; appelé aussi par npm run build.
import { build } from "esbuild";
import { mkdir, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileContent } from "../../markdown/compile.mjs";
import { esbuildContent } from "../../scripts/content-plugin.mjs";
import { runEssais } from "./essais/essais.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Lignes de contenu/ qui portent un tiret cadratin. */
async function dashes(dir) {
  const found = [];
  for (const e of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue;
    const file = path.join(e.parentPath, e.name);
    (await readFile(file, "utf8")).split("\n").forEach((line, i) => {
      if (line.includes("\u2014")) found.push(`${path.relative(root, file)}:${i + 1} : tiret cadratin`);
    });
  }
  return found;
}

export async function checkContent() {
  const { content, errors, usage } = compileContent(path.join(root, "contenu"));
  for (const [id, { plan }] of Object.entries(content.chapters)) {
    if (plan.piece && !existsSync(path.join(root, "public/pieces", `${plan.piece}.webp`))) errors.push(`${id} : pièce sans image : public/pieces/${plan.piece}.webp`);
  }
  await mkdir(path.join(root, ".build"), { recursive: true });
  const tmp = await mkdtemp(path.join(root, ".build", "ids-"));
  const out = path.join(tmp, "ids.cjs");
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
  const { ids, dataErrors } = createRequire(import.meta.url)(out);
  await rm(tmp, { recursive: true, force: true });
  errors.push(...dataErrors, ...(await dashes(path.join(root, "contenu"))));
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
  await runEssais();
  const errors = await checkContent();
  if (errors.length) {
    console.error(`${errors.length} problème(s) dans le contenu :\n` + errors.map((e) => "  " + e).join("\n"));
    process.exit(1);
  }
  console.log("Contenu vérifié : aucune erreur.");
}
