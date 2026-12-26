// Rien de perdu : chaque phrase des anciennes pages de chapitre (chNN-*.html) se retrouve dans le nouveau site.
// Les absences voulues sont écrites, avec leur raison, dans tools/check/exceptions.json.
// Usage : node tools/check/rien-de-perdu.mjs <ancien site construit> [nouveau site construit, dist/ par défaut]
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [oldDir, newDir = path.join(root, "dist")] = process.argv.slice(2);
if (!oldDir) {
  console.error("Usage : node tools/check/rien-de-perdu.mjs <ancien site> [nouveau site]");
  process.exit(2);
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const BLOCK = new Set("address article aside blockquote br caption dd details dialog div dl dt fieldset figcaption figure footer h1 h2 h3 h4 h5 h6 header label legend li main ol option p section summary svg table tbody td tfoot th thead title desc text tspan tr ul".split(" "));
/** Habillage : appels de référence et notes en marge (la notice reste dans Sources), navigation, commandes, pictogrammes. */
const CHROME = new Set(["cite", "sidenote", "tk", "btn", "iconbtn", "linkbtn", "order__grip", "order__btns", "anim__speed", "anim__time", "switch__track", "chead__status", "chead__repere"]);
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m)));

/** Texte lisible d'un fragment HTML, une ligne par bloc. */
function readable(html) {
  const stack = []; // éléments ouverts : { name, skip, boundary }
  let out = "";
  for (const [token] of html.matchAll(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g)) {
    const hidden = stack.at(-1)?.skip ?? false;
    if (token.startsWith("<!")) continue;
    if (token[0] !== "<") {
      if (!hidden) out += decode(token).replace(/\s+/g, " ");
      continue;
    }
    const name = /^<\/?([\w-]+)/.exec(token)?.[1].toLowerCase();
    if (!name) continue;
    const classes = /\sclass="([^"]*)"/.exec(token)?.[1].split(" ") ?? [];
    // Un élément en ligne qui porte une classe (titre, sous-titre, étiquette) ou un bouton est un morceau de texte à part,
    // sauf un sigle, qui fait partie de la phrase.
    const boundary = BLOCK.has(name) || (name === "span" && classes.length > 0) || (name === "button" && !classes.includes("term") && !classes.includes("cite__btn"));
    if (token[1] === "/") {
      let closed;
      do closed = stack.pop();
      while (closed && closed.name !== name);
      if (closed?.boundary) out += "\n";
      continue;
    }
    if (boundary) out += "\n";
    if (VOID.has(name) || token.endsWith("/>")) continue;
    const skip = hidden || name === "script" || name === "style" || name === "nav" || (name === "svg" && token.includes('aria-hidden="true"')) || classes.some((c) => CHROME.has(c));
    stack.push({ name, skip, boundary });
  }
  return out;
}

/** Comparaison sur les seules lettres et chiffres : ni la ponctuation ni les espaces ne comptent. */
const key = (s) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const sentences = (text) => text.split("\n").flatMap((line) => line.split(/(?<=[.!?…])\s+(?=[\p{Lu}«])/u)).map((s) => s.trim()).filter((s) => key(s).length > 1);
const pages = async (dir, filter) => (await readdir(dir)).filter((f) => filter.test(f)).sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));

const newFiles = await pages(newDir, /\.html$/);
const corpus = (await Promise.all(newFiles.map(async (f) => key(readable(await readFile(path.join(newDir, f), "utf8")))))).join("|");

const exceptions = JSON.parse(await readFile(path.join(root, "tools/check/exceptions.json"), "utf8"));
for (const e of exceptions) if (!e.raison || !(e.texte || e.motif)) throw new Error(`exceptions.json : « texte » ou « motif », et « raison » : ${JSON.stringify(e)}`);
const excused = exceptions.map((e) => {
  if (e.motif) {
    const re = new RegExp(e.motif, "u");
    return (s) => re.test(s);
  }
  const k = key(e.texte);
  return (s) => key(s) === k;
});

const oldFiles = await pages(oldDir, /^ch\d+-[a-z]+\.html$/);
if (!oldFiles.length) throw new Error(`aucune page chNN-*.html dans ${oldDir}`);
const missing = new Map(); // phrase → première page
let total = 0;
let excusedCount = 0;
for (const f of oldFiles) {
  const html = await readFile(path.join(oldDir, f), "utf8");
  const main = /<main[\s\S]*<\/main>/.exec(html)?.[0];
  if (!main) throw new Error(`${f} : pas de <main>`);
  for (const s of sentences(readable(main))) {
    total++;
    if (corpus.includes(key(s))) continue;
    if (excused.some((test) => test(s))) excusedCount++;
    else if (!missing.has(s)) missing.set(s, f);
  }
}

console.log(`${oldFiles.length} anciennes pages, ${total} phrases, ${excusedCount} absences voulues, ${missing.size} phrases perdues.`);
for (const [s, f] of missing) console.log(`  ${f} : ${s}`);
process.exitCode = missing.size ? 1 : 0;
