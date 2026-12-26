// Construit le site dans dist/ : une page HTML complète par adresse (produite à l'avance), les renvois des anciennes adresses,
// le script et la feuille de style communs.
// Usage : node scripts/build.mjs [--dev]
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { decouper, esbuildContent, esbuildTypo, pageScript, searchScript } from "./content-plugin.mjs";
import { compileContent } from "../markdown/compile.mjs";
import { checkContent } from "../tools/check/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dev = process.argv.includes("--dev");
const out = path.resolve(root, process.env.RC_DIST || "dist");
if ((root + path.sep).startsWith(out + path.sep)) throw new Error(`RC_DIST ne peut pas contenir le dépôt : ${out}`);

// Adresse des versions en ligne : celle de src/lib/publication.ts, sauf pour un essai (RC_ADAPTATIONS).
const adresse = { __RC_ADAPTATIONS__: JSON.stringify(process.env.RC_ADAPTATIONS || "") };

const common = {
  bundle: true,
  jsx: "automatic",
  charset: "utf8",
  legalComments: "none",
  loader: { ".woff": "dataurl", ".woff2": "dataurl", ".svg": "text", ".png": "dataurl" },
  plugins: [esbuildContent(root), esbuildTypo(root)],
  logLevel: "warning"
};

// Un dossier de travail par construction : deux constructions peuvent tourner en même temps.
await mkdir(path.join(root, ".build"), { recursive: true });
const tmp = await mkdtemp(path.join(root, ".build", "site-"));
await rm(out, { recursive: true, force: true });

/* 0. Vérification du contenu (syntaxe et identifiants) */
const problems = await checkContent();
if (problems.length) {
  console.error(`${problems.length} problème(s) dans le contenu :\n` + problems.map((e) => "  " + e).join("\n"));
  process.exit(1);
}

/* 1. Script et styles du navigateur */
const { content } = compileContent(path.join(root, "contenu"));
const decoupe = decouper(root, content);
const client = await build({
  ...common,
  plugins: [decoupe.plugin, esbuildTypo(root)],
  entryPoints: [path.join(root, "src/main.tsx")],
  outdir: path.join(tmp, "client"),
  format: "iife",
  loader: { ...common.loader, ".woff": "file", ".woff2": "file" },
  assetNames: "[name].[hash]",
  target: ["es2020", "chrome100", "safari15", "firefox100"],
  minify: !dev,
  define: { "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production"), ...adresse },
  metafile: true
});
const js = await readFile(path.join(tmp, "client/main.js"), "utf8");
const css = await readFile(path.join(tmp, "client/main.css"), "utf8");
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 10);
const jsFile = `assets/app.${hash(js)}.js`;
const cssFile = `assets/app.${hash(css)}.css`;
await mkdir(path.join(out, "assets"), { recursive: true });
await writeFile(path.join(out, jsFile), js);
await writeFile(path.join(out, cssFile), css);
// Index de recherche : chargé seulement quand on ouvre la recherche (un script, pas fetch : marche aussi en file://).
const searchJs = searchScript(content.search);
const searchFile = `assets/recherche.${hash(searchJs)}.js`;
await writeFile(path.join(out, searchFile), searchJs);
for (const f of await readdir(path.join(tmp, "client"))) {
  if (!/\.(js|css)$/.test(f)) await cp(path.join(tmp, "client", f), path.join(out, "assets", f));
}

/* 2. Rendu de chaque page à l'avance */
await build({
  ...common,
  entryPoints: [path.join(root, "src/ssr.tsx")],
  outfile: path.join(tmp, "ssr.cjs"),
  platform: "node",
  format: "cjs",
  loader: { ...common.loader, ".css": "empty", ".woff": "empty", ".woff2": "empty", ".png": "empty" },
  define: { "process.env.NODE_ENV": '"production"', ...adresse }
});
const ssr = createRequire(import.meta.url)(path.join(tmp, "ssr.cjs"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Avant l'affichage : marqueur « js » (sans JavaScript, la page reste lisible), taille du texte choisie,
// et place réservée à « Reprendre » sur l'accueil quand un chapitre a déjà été ouvert.
const boot = `(function(){var d=document.documentElement;d.classList.add("js");try{var s=JSON.parse(localStorage.getItem("rc-initiation-v2")||localStorage.getItem("rc-initiation-v1")||"{}");if(s.scale)d.style.setProperty("--user-scale",String(Math.max(0.95,s.scale)));if(/^ch\\d+/.test(s.resume||""))d.setAttribute("data-reprise","")}catch(e){}})();`;

// Les données de la page puis le script de l'application sont chargés juste après le premier affichage :
// le texte apparaît sans attendre.
const start = `(function(){var p=document.currentScript.dataset.page;requestAnimationFrame(function(){setTimeout(function(){[p,"${jsFile}"].forEach(function(f){var s=document.createElement("script");s.src=f;s.async=false;document.body.appendChild(s)})},0)})})();`;

// Anciennes adresses d'un chapitre (ch3-cours.html) : vers sa page, à la bonne partie, en gardant l'ancre demandée.
const renvoi = `(function(){var d=document.currentScript.dataset;location.replace(d.vers+(location.hash||"#"+d.partie))})();`;

// Ces scripts sont des fichiers, pas du code dans la page : la politique de sécurité du site refuse les scripts en ligne.
const bootFile = "assets/affichage.js";
const startFile = `assets/demarrage.${hash(start)}.js`;
const renvoiFile = `assets/renvoi.${hash(renvoi)}.js`;
await writeFile(path.join(out, bootFile), boot);
await writeFile(path.join(out, startFile), start);
await writeFile(path.join(out, renvoiFile), renvoi);

const head = (title) => `<!DOCTYPE html>
<html lang="fr" data-recherche="${searchFile}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${esc(title)}</title>`;

const page = (id, r, dataFile) => `${head(r.title)}
    <meta name="description" content="${esc(r.description)}" />
    <script src="${bootFile}"></script>
    <link rel="stylesheet" href="${cssFile}" />
    <link rel="preload" href="${dataFile}" as="script" />
    <link rel="preload" href="${jsFile}" as="script" />
  </head>
  <body class="luxe">
    <noscript><p class="cadre">Sans JavaScript, le cours se lit en entier. Les quiz, les exercices, les outils de calcul, les filtres, la recherche et le suivi ne marchent pas.</p></noscript>
    <div id="root" data-route="${esc(id)}">${r.html}</div>
    <script src="${startFile}" data-page="${dataFile}"></script>
  </body>
</html>
`;

const redirect = (ch, part) => `${head(`Chapitre ${ch.n}, ${ch.nom}`)}
    <link rel="canonical" href="${ch.id}.html" />
    <script src="${renvoiFile}" data-vers="${ch.id}.html" data-partie="${part}"></script>
    <meta http-equiv="refresh" content="0; url=${ch.id}.html#${part}" />
    <link rel="stylesheet" href="${cssFile}" />
  </head>
  <body class="luxe">
    <main class="cadre">
      <p>Cette page a changé d’adresse. <a href="${ch.id}.html#${part}">Ouvrir le chapitre ${ch.n}, ${esc(ch.nom)}</a></p>
    </main>
  </body>
</html>
`;

let total = 0;
let lourde = [0, ""]; // la page dont les données pèsent le plus
for (const id of ssr.routes) {
  const r = ssr.render(id);
  const data = pageScript(decoupe.page(id));
  const dataFile = `assets/page.${id}.${hash(data)}.js`;
  await writeFile(path.join(out, dataFile), data);
  if (Buffer.byteLength(data) > lourde[0]) lourde = [Buffer.byteLength(data), id];
  const html = page(id, r, dataFile);
  total += Buffer.byteLength(html);
  await writeFile(path.join(out, r.file), html);
}
for (const ch of ssr.chapitres) {
  for (const part of ["avant", "cours", "exercer", "verifier", "sources"]) await writeFile(path.join(out, `${ch.id}-${part}.html`), redirect(ch, part));
}

/* 3. Fichiers statiques (vidéos MP4 exportées, etc.) */
if (existsSync(path.join(root, "public"))) await cp(path.join(root, "public"), out, { recursive: true });

await rm(tmp, { recursive: true, force: true });
const kb = (n) => (n / 1024).toFixed(0) + " Ko";
console.log(`${path.relative(root, out)}/ : ${ssr.routes.length} pages (${kb(total)} de HTML) et ${ssr.chapitres.length * 5} renvois, ${jsFile} ${kb(Buffer.byteLength(js))} (données d’une page : ${kb(lourde[0])} au plus, ${lourde[1]}), ${cssFile} ${kb(Buffer.byteLength(css))}, ${searchFile} ${kb(Buffer.byteLength(searchJs))}`);
const inputs = Object.entries(client.metafile.inputs)
  .map(([file, info]) => [file.replace(/^.*node_modules\//, "node_modules/"), info.bytes])
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4);
for (const [file, bytes] of inputs) console.log(`  ${kb(bytes).padStart(7)}  ${file}`);
