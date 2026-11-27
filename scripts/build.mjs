// Construit le site dans dist/ : une page HTML complète par étape (produite à l'avance), plus le script et la feuille de style communs.
// Usage : node scripts/build.mjs [--dev]
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { esbuildContent } from "./content-plugin.mjs";
import { checkContent } from "../tools/check/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dev = process.argv.includes("--dev");
const tmp = path.join(root, ".build");
const out = path.join(root, "dist");

const common = {
  bundle: true,
  jsx: "automatic",
  charset: "utf8",
  legalComments: "none",
  loader: { ".woff": "dataurl", ".woff2": "dataurl", ".svg": "text" },
  plugins: [esbuildContent(root)],
  logLevel: "warning"
};

await rm(tmp, { recursive: true, force: true });
await rm(out, { recursive: true, force: true });

/* 0. Vérification du contenu (syntaxe et identifiants) */
const problems = await checkContent();
if (problems.length) {
  console.error(`${problems.length} problème(s) dans le contenu :\n` + problems.map((e) => "  " + e).join("\n"));
  process.exit(1);
}

/* 1. Script et styles du navigateur */
const client = await build({
  ...common,
  entryPoints: [path.join(root, "src/main.tsx")],
  outdir: path.join(tmp, "client"),
  format: "iife",
  loader: { ...common.loader, ".woff": "file", ".woff2": "file" },
  assetNames: "[name].[hash]",
  target: ["es2020", "chrome100", "safari15", "firefox100"],
  minify: !dev,
  define: { "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production") },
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
  loader: { ...common.loader, ".css": "empty", ".woff": "empty", ".woff2": "empty" },
  define: { "process.env.NODE_ENV": '"production"' }
});
const ssr = createRequire(import.meta.url)(path.join(tmp, "ssr.cjs"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Avant l'affichage : thème et taille de texte choisis, et marqueur « js » (sans JavaScript, la page reste lisible).
const boot = `(function(){var d=document.documentElement;d.classList.add("js");try{var s=JSON.parse(localStorage.getItem("rc-initiation-v2")||localStorage.getItem("rc-initiation-v1")||"{}");var t=s.theme||"auto";var dark=t==="dark"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);d.dataset.theme=dark?"dark":"light";if(s.scale)d.style.setProperty("--user-scale",String(s.scale))}catch(e){}})();`;

// Le script de l'application est chargé juste après le premier affichage : le texte apparaît sans attendre.
const start = `requestAnimationFrame(function(){setTimeout(function(){var s=document.createElement("script");s.src="${jsFile}";document.body.appendChild(s)},0)});`;

const page = (id, r) => `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${esc(r.description)}" />
    <meta name="color-scheme" content="light dark" />
    <title>${esc(r.title)}</title>
    <script>${boot}</script>
    <link rel="stylesheet" href="${cssFile}" />
    <link rel="preload" href="${jsFile}" as="script" />
  </head>
  <body>
    <noscript><p class="noscript">JavaScript est désactivé : le cours reste lisible, mais les quiz, les animations, la recherche et le suivi de votre progression ne fonctionnent pas.</p></noscript>
    <div id="root" data-route="${esc(id)}">${r.html}</div>
    <script>${start}</script>
  </body>
</html>
`;

let total = 0;
for (const id of ssr.routes) {
  const r = ssr.render(id);
  const html = page(id, r);
  total += Buffer.byteLength(html);
  await writeFile(path.join(out, r.file), html);
}

/* 3. Fichiers statiques (vidéos MP4 exportées, etc.) */
if (existsSync(path.join(root, "public"))) await cp(path.join(root, "public"), out, { recursive: true });

await rm(tmp, { recursive: true, force: true });
const kb = (n) => (n / 1024).toFixed(0) + " Ko";
console.log(`dist/ : ${ssr.routes.length} pages (${kb(total)} de HTML), ${jsFile} ${kb(Buffer.byteLength(js))}, ${cssFile} ${kb(Buffer.byteLength(css))}`);
const inputs = Object.entries(client.metafile.inputs)
  .map(([file, info]) => [file.replace(/^.*node_modules\//, "node_modules/"), info.bytes])
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4);
for (const [file, bytes] of inputs) console.log(`  ${kb(bytes).padStart(7)}  ${file}`);
