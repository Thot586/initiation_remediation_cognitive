// Vérifie le contenu : syntaxe Markdown et plan des chapitres (markdown/compile.mjs), forme des données,
// identifiants (références, sigles, quiz, fiches, schémas, animations, liens), nombres de questions annoncés,
// images des pièces et tirets cadratins.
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

/** Fiches du cours où une question peut renvoyer : les volets du plan et les cartes d'outils. */
function ficheIds(chapters) {
  const ids = new Set();
  const cards = (nodes) => {
    for (const n of nodes) {
      if (typeof n === "string") continue;
      if (n.k === "ToolCard") ids.add(n.p.id);
      if (n.c) cards(n.c);
    }
  };
  for (const { plan } of Object.values(chapters))
    for (const f of plan.groupes.flatMap((g) => g.fiches)) {
      if (f.titre) ids.add(f.id);
      cards(f.corps);
    }
  return ids;
}

/** Les nombres de questions écrits dans les textes suivent les données. */
async function writtenCounts(dir, { final, pos }) {
  const written = [
    ["pages/final.md", /(\d+) questions sur l’ensemble/, final],
    ["pages/final.md", /les (\d+) questions du test de positionnement/, pos],
    ["pages/final.md", /(\d+) questions nouvelles/, final - pos],
    ["accueil.json", /(\d+) questions, notées/, final],
    ["accueil.json", /(\d+) questions avant de commencer/, pos],
    ["pages/positionnement.md", /(\d+) questions sur l’ensemble/, pos],
    ["pages/positionnement.md", /Ces (\d+) questions/, pos]
  ];
  const errors = [];
  for (const [file, pattern, n] of written) {
    const m = (await readFile(path.join(dir, file), "utf8")).match(pattern);
    if (!m) errors.push(`contenu/${file} : nombre de questions introuvable (${pattern.source})`);
    else if (Number(m[1]) !== n) errors.push(`contenu/${file} : « ${m[0]} » au lieu de ${n}`);
  }
  return errors;
}

/** Une scène a 2 images : la grande, et la petite pour le téléphone. */
const imagesAbsentes = (ou, image) =>
  [image, `${image}-petite`].filter((nom) => !existsSync(path.join(root, "public/scenes", `${nom}.webp`))).map((nom) => `${ou} : scène sans image : public/scenes/${nom}.webp`);

export async function checkContent() {
  const { content, errors, usage } = compileContent(path.join(root, "contenu"));
  for (const [id, { plan }] of Object.entries(content.chapters)) {
    if (plan.piece && !existsSync(path.join(root, "public/pieces", `${plan.piece}.webp`))) errors.push(`${id} : pièce sans image : public/pieces/${plan.piece}.webp`);
    for (const f of plan.groupes.flatMap((g) => g.fiches)) if (f.scene) errors.push(...imagesAbsentes(id, f.scene.image));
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
  const { ids, fiches, imagesDesCas, counts, dataErrors } = createRequire(import.meta.url)(out);
  await rm(tmp, { recursive: true, force: true });
  errors.push(...dataErrors, ...(await dashes(path.join(root, "contenu"))), ...(await writtenCounts(path.join(root, "contenu"), counts)));
  const known = ficheIds(content.chapters);
  for (const { question, fiche } of fiches) if (fiche && !known.has(fiche)) errors.push(`questions : ${question} : fiche inconnue : ${fiche}`);
  for (const { cas, image } of imagesDesCas) errors.push(...imagesAbsentes(`scenarios.json : ${cas}`, image));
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
