// Migration unique : convertit les données de la version 1 (scripts globaux RC.*) en modules TypeScript typés.
// Usage : node tools/migration/export-data.cjs <dossier des données v1> <dossier src/data>
const vm = require("vm");
const fs = require("fs");
const path = require("path");

const [, , legacyDir, outDir] = process.argv;
if (!legacyDir || !outDir) {
  console.error("Usage : node export-data.cjs <legacy/data> <src/data>");
  process.exit(1);
}

// Typographie française : espace fine insécable avant ; : ! ? » et après «, séparateur de milliers.
const NN = " ";
const typoText = (t) =>
  t
    .replace(/^ ([;:!?»])/, NN + "$1")
    .replace(/(\S) ([;:!?»])/g, "$1" + NN + "$2")
    .replace(/« /g, "«" + NN)
    .replace(/(\d) (?=\d{3}\b)/g, "$1" + NN);
const typo = (s) => s.split(/(<[^>]+>)/).map((part) => (part.startsWith("<") ? part : typoText(part))).join("");
const deep = (v) => {
  if (typeof v === "string") return typo(v);
  if (Array.isArray(v)) return v.map(deep);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x !== "function").map(([k, x]) => [k, deep(x)]));
  return v;
};

// Chargement dans un contexte isolé, fichier par fichier, pour savoir d'où vient chaque question.
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
const chapterFiles = fs.readdirSync(legacyDir).filter((f) => /^q_ch\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
const files = ["core.js", ...chapterFiles, "q_eval.js", "extras.js"];
const origin = [];
for (const f of files) {
  const before = ctx.RC ? ctx.RC.Q.length : 0;
  vm.runInContext(fs.readFileSync(path.join(legacyDir, f), "utf8"), ctx, { filename: f });
  const after = ctx.RC.Q.length;
  if (after > before) origin.push([f, before, after]);
}
const RC = ctx.RC;

const header = "// Fichier généré par tools/migration/export-data.cjs à partir de la version 1 du module, puis maintenu à la main.\n";
const json = (v) => JSON.stringify(deep(v), null, 2);
const write = (rel, body) => {
  const file = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, header + body);
  console.log("écrit", rel, (Buffer.byteLength(body) / 1024).toFixed(1) + " Ko");
};

write("chapters.ts", `import type { Chapter } from "../types";\n\nexport const chapters: Chapter[] = ${json(RC.chapters)};\n`);
write("self-items.ts", `export const selfItems: string[] = ${json(RC.selfItems)};\n`);
write("refs.ts", `import type { Reference } from "../types";\n\nexport const refs: Record<string, Reference> = ${json(RC.refs)};\n`);
write("glossary.ts", `import type { GlossaryEntry } from "../types";\n\nexport const glossary: Record<string, GlossaryEntry> = ${json(RC.glossary)};\n`);
write("flashcards.ts", `import type { Flashcard } from "../types";\n\nexport const flashcards: Flashcard[] = ${json(RC.flashcards)};\n`);
write("scenarios.ts", `import type { Scenario } from "../types";\n\nexport const scenarios: Record<string, Scenario> = ${json(RC.scenarios)};\n`);
write("dice.ts", `import type { DiceGame } from "../types";\n\nexport const dice: DiceGame = ${json(RC.dice)};\n`);
write("erfcs.ts", `import type { ErfcsCase } from "../types";\n\nexport const erfcsCase: ErfcsCase = ${json(RC.erfcsCase)};\n`);
write("programs.ts", `import type { Program } from "../types";\n\nexport const programs: Program[] = ${json(RC.programs)};\n`);

// Questions : un module par fichier d'origine, ordre et identifiants conservés.
const keyOrder = ["id", "set", "ch", "type", "stem", "q", "options", "items", "pairs", "choices", "answer", "keepOrder", "keepChoiceOrder", "pts", "explain", "ref"];
const tidy = (q) => {
  const o = {};
  for (const k of keyOrder) if (q[k] !== undefined) o[k] = q[k];
  for (const k of Object.keys(q)) if (!(k in o) && typeof q[k] !== "function") o[k] = q[k];
  return o;
};
const modules = [];
for (const [f, a, b] of origin) {
  const name = f === "q_eval.js" ? "evaluation" : "ch" + String(parseInt(f.slice(4))).padStart(2, "0");
  const qs = RC.Q.slice(a, b).map(tidy);
  write(`questions/${name}.ts`, `import type { Question } from "../../types";\n\nexport const questions: Question[] = ${json(qs)};\n`);
  modules.push(name);
}
write(
  "questions/all.ts",
  modules.map((m, i) => `import { questions as q${i} } from "./${m}";`).join("\n") +
    `\nimport type { Question } from "../../types";\n\n/** Toutes les questions, dans l'ordre d'origine. */\nexport const allQuestions: Question[] = [${modules.map((_, i) => `...q${i}`).join(", ")}];\n`
);
console.log("questions :", RC.Q.length, "réparties en", modules.length, "modules");
