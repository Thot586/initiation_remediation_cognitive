// Migration ponctuelle : convertit le contenu TSX (src/content/legacy) en fichiers Markdown (contenu/)
// et extrait les schémas SVG en composants (src/illustrations).
// Usage : node tools/migration/tsx2md.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const legacy = path.join(root, "src/content/legacy");
const out = path.join(root, "contenu");
const illus = path.join(root, "src/illustrations/schemas");

const TAB_FN = { avant: "Avant", cours: "Cours", exercer: "Exercer", verifier: "Verifier", sources: "Sources" };
const TAB_FILES = { avant: "1-avant.md", cours: "2-cours.md", exercer: "3-exercer.md", verifier: "4-verifier.md", sources: "5-sources.md" };
const SHAPES = { circle: "rond", square: "carré", triangle: "triangle", diamond: "losange", star: "étoile", hexagon: "hexagone" };
const COLORS = { blue: "bleu", yellow: "jaune", red: "rouge", green: "vert", violet: "violet", ink: "encre" };
const TONES = { info: "info", warn: "attention", ok: "ok" };
const LEVELS = { high: "fort", mid: "moyen", low: "faible" };
const HOSTS = {
  SourcesList: "sources",
  ExamHost: "examen",
  ReviewHost: "revisions",
  ProgressHost: "progression",
  GlossaryHost: "glossaire",
  BibliographyHost: "bibliographie",
  PathMap: "parcours"
};

const figures = [];
let sf; // fichier source courant

/* ------------------------------------------------------------------ JSX : accès */
const tagName = (n) => (ts.isJsxElement(n) ? n.openingElement.tagName.getText(sf) : ts.isJsxSelfClosingElement(n) ? n.tagName.getText(sf) : ts.isJsxFragment(n) ? "#frag" : null);
const attrsOf = (n) => (ts.isJsxElement(n) ? n.openingElement.attributes : n.attributes).properties;

function props(n) {
  const p = {};
  if (ts.isJsxFragment(n)) return p;
  for (const a of attrsOf(n)) {
    if (!ts.isJsxAttribute(a)) throw new Error("spread non pris en charge");
    const name = a.name.getText(sf);
    const init = a.initializer;
    if (!init) p[name] = true;
    else if (ts.isStringLiteral(init)) p[name] = init.text;
    else if (ts.isJsxExpression(init)) p[name] = evalExpr(init.expression);
  }
  return p;
}

function evalExpr(e) {
  if (!e) return undefined;
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text;
  if (ts.isArrayLiteralExpression(e)) return e.elements.map(evalExpr);
  if (ts.isNumericLiteral(e)) return Number(e.text);
  if (e.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (e.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isParenthesizedExpression(e)) return evalExpr(e.expression);
  if (ts.isJsxElement(e) || ts.isJsxFragment(e) || ts.isJsxSelfClosingElement(e)) return { jsx: e };
  if (ts.isObjectLiteralExpression(e)) return { obj: e };
  throw new Error("expression non prise en charge : " + e.getText(sf).slice(0, 80));
}

/** Enfants significatifs, avec le nettoyage des espaces propre à JSX. */
function kids(n) {
  if (ts.isJsxSelfClosingElement(n)) return [];
  const res = [];
  for (const c of n.children) {
    if (ts.isJsxText(c)) {
      const t = decodeEntities(cleanJsxText(c.text));
      if (t) res.push(t);
    } else if (ts.isJsxExpression(c)) {
      if (!c.expression) continue;
      const v = evalExpr(c.expression);
      if (typeof v === "string") res.push(v);
      else if (v && v.jsx) res.push(v.jsx);
    } else res.push(c);
  }
  return res;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e] ?? m));
}

function cleanJsxText(text) {
  const lines = text.split(/\r\n|\n|\r/);
  let last = 0;
  for (let i = 0; i < lines.length; i++) if (/[^ \t]/.test(lines[i])) last = i;
  let str = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFirst = i === 0;
    const isLast = i === lines.length - 1;
    const isLastNonEmpty = i === last;
    let trimmed = line.replace(/\t/g, " ");
    if (!isFirst) trimmed = trimmed.replace(/^[ ]+/, "");
    if (!isLast) trimmed = trimmed.replace(/[ ]+$/, "");
    if (trimmed) {
      if (!isLastNonEmpty) trimmed += " ";
      str += trimmed;
    }
  }
  return str;
}

/* ------------------------------------------------------------------ texte Markdown */
const unNN = (s) => s.replace(/ /g, " ");

function escText(s, { table = false } = {}) {
  let t = unNN(s)
    .replace(/\\/g, "\\\\")
    .replace(/([*_`[\]<])/g, "\\$1")
    .replace(/&(?=[#a-zA-Z0-9]+;)/g, "\\&")
    .replace(/:(?=[A-Za-zÀ-ÿ])/g, "\\:");
  if (table) t = t.replace(/\|/g, "\\|");
  return t;
}

function escAttr(v) {
  const s = unNN(String(v));
  if (/^[\w.:/-]+$/.test(s) && !/^\d/.test(s.slice(0, 0))) return s;
  return s.includes('"') ? `'${s}'` : `"${s}"`;
}

function attrs(list) {
  const parts = [];
  for (const [k, v] of list) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "#") parts.push("#" + v);
    else if (v === true) parts.push(k);
    else parts.push(`${k}=${escAttr(v)}`);
  }
  return parts.length ? `{${parts.join(" ")}}` : "";
}

/** Texte en ligne. */
function inline(nodes, opt = {}) {
  let s = "";
  for (const n of nodes) {
    if (typeof n === "string") {
      s += escText(n, opt);
      continue;
    }
    const tag = tagName(n);
    const p = props(n);
    switch (tag) {
      case "b":
      case "strong":
        s += `**${inline(kids(n), opt)}**`;
        break;
      case "i":
      case "em":
        s += `*${inline(kids(n), opt)}*`;
        break;
      case "sup":
        s += `:sup[${inline(kids(n), opt)}]`;
        break;
      case "br":
        s += "\\\n";
        break;
      case "a": {
        const href = p.href || "";
        const to = href.startsWith("#") ? href.slice(1) : href;
        s += `[${inline(kids(n), opt)}](${to})`;
        break;
      }
      case "Cite":
        s += `[${p.ids.map((i) => "@" + i).join("; ")}]`;
        break;
      case "Term": {
        const k = kids(n);
        if (!k.length) s += `:sigle[${p.k}]`;
        else {
          const txt = inline(k, opt);
          s += txt === p.k ? `:sigle[${p.k}]` : `:sigle[${txt}]{k=${escAttr(p.k)}}`;
        }
        break;
      }
      case "Pill":
        s += `:preuve[${inline(kids(n), opt)}]{niveau=${LEVELS[p.level]}}`;
        break;
      case "#frag":
        s += inline(kids(n), opt);
        break;
      default:
        throw new Error(`élément en ligne inattendu <${tag}> ligne ${line(n)}`);
    }
  }
  return s;
}

const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
const BLOCK_TAGS = new Set(["p", "ul", "ol", "h2", "h3", "h4", "table", "dl", "div", "header", "svg"]);
const INLINE_COMPONENTS = new Set(["Cite", "Term", "Pill", "b", "i", "strong", "em", "sup", "br", "a", "#frag"]);
const isInline = (n) => typeof n === "string" || INLINE_COMPONENTS.has(tagName(n));

/** Contenu d'une prop (chaîne ou fragment JSX) en texte Markdown. */
function propInline(v) {
  if (v == null) return "";
  if (typeof v === "string") return escText(v);
  if (v.jsx) return inline(kids(v.jsx));
  throw new Error("prop inattendue");
}
function propPlain(v) {
  return typeof v === "string" ? unNN(v) : v && v.jsx ? unNN(plainText(v.jsx)) : "";
}
function plainText(n) {
  if (typeof n === "string") return n;
  return kids(n).map(plainText).join("");
}

/* ------------------------------------------------------------------ blocs */
/**
 * Convertit une suite de nœuds blocs. Renvoie { md, depth } : depth = profondeur maximale
 * de blocs ::: imbriqués, pour choisir le nombre de deux-points des blocs englobants.
 */
function blocks(nodes) {
  const parts = [];
  let depth = 0;
  let run = [];
  const flush = () => {
    if (run.length) {
      const t = inline(run).trim();
      if (t) parts.push(t);
      run = [];
    }
  };
  for (const n of nodes) {
    if (isInline(n)) {
      run.push(n);
      continue;
    }
    flush();
    const r = block(n);
    if (r) {
      parts.push(r.md);
      depth = Math.max(depth, r.depth || 0);
    }
  }
  flush();
  return { md: parts.join("\n\n"), depth };
}

function fence(name, label, attrList, body, extraDepth = 0) {
  const colons = ":".repeat(3 + body.depth + extraDepth);
  const lab = label != null ? `[${label}]` : "";
  const head = `${colons}${name}${lab}${attrs(attrList)}`;
  return { md: body.md ? `${head}\n${body.md}\n${colons}` : `${head}\n${colons}`, depth: body.depth + 1 + extraDepth };
}

const leaf = (name, attrList) => ({ md: `::${name}${attrs(attrList)}`, depth: 0 });

function listMd(items, ordered) {
  return items
    .map((li, i) => {
      const marker = ordered ? `${i + 1}.` : "-";
      const pad = " ".repeat(marker.length + 1);
      const k = kids(li);
      const body = k.every(isInline) ? { md: inline(k).trim() } : blocks(k);
      return marker + " " + body.md.split("\n").map((l, j) => (j === 0 || !l ? l : pad + l)).join("\n");
    })
    .join(ordered ? "\n" : "\n");
}

function tableMd(table) {
  const sections = kids(table);
  const rows = [];
  for (const s of sections) for (const tr of kids(s)) rows.push(kids(tr));
  const cells = rows.map((r) => r.map((c) => inline(kids(c), { table: true }).trim()));
  const head = cells[0];
  const sep = head.map(() => "---");
  return [head, sep, ...cells.slice(1)].map((r) => `| ${r.join(" | ")} |`).join("\n");
}

function dlItems(dl) {
  const k = kids(dl);
  const items = [];
  for (let i = 0; i < k.length; i += 2) {
    const dt = k[i];
    const dd = k[i + 1];
    if (tagName(dt) !== "dt" || tagName(dd) !== "dd") throw new Error("dl inattendue ligne " + line(dl));
    const ddk = kids(dd);
    const desc = ddk.every(isInline) ? inline(ddk).trim() : blocks(ddk).md;
    items.push(`- **${inline(kids(dt)).trim()}** ${desc.split("\n").map((l, j) => (j === 0 || !l ? l : "  " + l)).join("\n")}`);
  }
  return items.join("\n");
}

function slug(s) {
  return s
    .toLowerCase()
    .replace(/^(l|d|qu)[’']/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function block(n) {
  const tag = tagName(n);
  const p = props(n);
  const k = () => kids(n);
  switch (tag) {
    case "#frag":
      return blocks(k());
    case "p": {
      if (p.className === "legend") return leaf("legende-frise", []);
      const text = inline(k()).trim();
      const safe = text.replace(/^([#>+-]|\d+[.)])(\s)/, "\\$1$2");
      if (p.className === "small") return fence("petit", null, [], { md: safe, depth: 0 });
      if (p.className === "sources-note") return fence("note-sources", null, [], { md: safe, depth: 0 });
      if (p.className === "legend") return leaf("legende-frise", []);
      if (p.className) throw new Error("classe de paragraphe inattendue " + p.className);
      return { md: safe, depth: 0 };
    }
    case "h2":
    case "h3":
    case "h4":
      return { md: "#".repeat(Number(tag[1])) + " " + inline(k()).trim(), depth: 0 };
    case "ul":
    case "ol":
      return { md: listMd(k(), tag === "ol"), depth: 0 };
    case "header": {
      const [h1, lede, ...rest] = k();
      if (rest.length) throw new Error("en-tête inattendu");
      return { md: `# ${inline(kids(h1)).trim()}` + (lede ? `\n\n${inline(kids(lede)).trim()}` : ""), depth: 0 };
    }
    case "Accordion":
      return fence(
        "accordeon",
        propInline(p.title),
        [
          ["#", p.id],
          ["sous-titre", p.sub && propPlain(p.sub)],
          ["ouvert", p.open]
        ],
        blocks(k())
      );
    case "Essentiel":
      return fence("essentiel", null, [], blocks(k()));
    case "KeyTakeaways":
      return fence("a-retenir", null, [], blocks(k()));
    case "Objectives":
      return fence("objectifs", null, [], { md: listMd(k(), false), depth: 0 });
    case "Myth":
      return fence("idee-recue", propInline(p.claim), [], blocks(k()));
    case "Callout":
      return fence("encadre", p.title != null ? propInline(p.title) : null, [["ton", p.tone && p.tone !== "info" ? TONES[p.tone] : undefined]], blocks(k()));
    case "Figure": {
      const ch = k();
      const svg = ch.find((c) => tagName(c) === "svg");
      const title = svg ? kids(svg).find((c) => tagName(c) === "title") : null;
      const id = slug(title ? plainText(title) : "figure-" + line(n));
      figures.push({ id, source: svg.getText(sf), title: title ? plainText(title) : id });
      const caption = p.caption != null ? propInline(p.caption) : "";
      return caption ? fence("figure", null, [["#", id]], { md: caption, depth: 0 }) : leaf("figure", [["#", id]]);
    }
    case "TableWrap": {
      const t = k().find((c) => tagName(c) === "table");
      return { md: tableMd(t), depth: 0 };
    }
    case "SeeMore":
      return fence("voir-plus", escText(p.label), [], blocks(k()));
    case "SayList":
      return fence("dire-autrement", null, [], {
        md: k()
          .map((s) => {
            const sp = props(s);
            return `- ${propInline(sp.no)} → ${propInline(sp.yes)}`;
          })
          .join("\n"),
        depth: 0
      });
    case "Steps":
      return fence("etapes", null, [], {
        md: k()
          .map((s, i) => {
            const sp = props(s);
            const sk = kids(s);
            const d = sk.every(isInline) ? inline(sk).trim() : blocks(sk).md;
            return `${i + 1}. **${escText(sp.title)}** : ${d}`;
          })
          .join("\n"),
        depth: 0
      });
    case "CaseCard": {
      const [shape, color] = (p.token || "").split(" ");
      return fence("cas", propInline(p.title), [["jeton", p.token ? `${SHAPES[shape]} ${COLORS[color]}` : undefined], ["fictif", p.fictif]], blocks(k()));
    }
    case "Duo": {
      const [a, b] = k();
      const A = blocks(kids(a));
      const B = blocks(kids(b));
      return fence("deux-colonnes", null, [], { md: `${A.md}\n\n---\n\n${B.md}`, depth: Math.max(A.depth, B.depth) });
    }
    case "Definitions": {
      const items = [];
      const ch = k();
      for (let i = 0; i < ch.length; i += 2) {
        const ddk = kids(ch[i + 1]);
        const desc = ddk.every(isInline) ? inline(ddk).trim() : blocks(ddk).md;
        items.push(`- **${inline(kids(ch[i])).trim()}** ${desc}`);
      }
      return fence("definitions", null, [], { md: items.join("\n"), depth: 0 });
    }
    case "FilterChips":
      return fence("filtres", escText(p.label), [["groupe", p.group], ["initial", p.initial]], {
        md: p.options.map(([v, l]) => `- ${v} : ${escText(l)}`).join("\n"),
        depth: 0
      });
    case "Timeline": {
      const items = k().map((ti) => {
        const tp = props(ti);
        const [acc] = kids(ti);
        if (tagName(acc) !== "Accordion") throw new Error("élément de frise inattendu ligne " + line(ti));
        const ap = props(acc);
        return { group: tp.group, r: fence("accordeon", propInline(ap.title), [["#", ap.id], ["date", tp.year], ["filtres", tp.tags], ["sous-titre", ap.sub && propPlain(ap.sub)]], blocks(kids(acc))) };
      });
      const body = { md: items.map((x) => x.r.md).join("\n\n"), depth: Math.max(...items.map((x) => x.r.depth)) };
      return fence("frise", null, [["groupe", items[0].group]], body, 0);
    }
    case "ToolGrid": {
      const cards = k().map((tc) => {
        const tp = props(tc);
        const [shape, color] = tp.token.split(" ");
        const dl = kids(tc).find((c) => tagName(c) === "dl");
        return { group: tp.group, r: fence("outil", propInline(tp.name), [["jeton", `${SHAPES[shape]} ${COLORS[color]}`], ["filtres", tp.tags], ["besoin", tp.need && propPlain(tp.need)]], { md: dlItems(dl), depth: 0 }) };
      });
      return fence("outils", null, [["groupe", cards[0].group]], { md: cards.map((c) => c.r.md).join("\n\n"), depth: 1 });
    }
    case "Reflection": {
      const extra = blocks(k());
      const body = propInline(p.prompt) + (extra.md ? `\n\n${extra.md}` : "") + (p.answer != null ? `\n\n---\n\n${propInline(p.answer)}` : "");
      return fence("reflexion", null, [["#", p.noteId], ["titre", p.title], ["bouton", p.answerLabel && p.answerLabel !== "Voir une proposition de réponse" ? p.answerLabel : undefined]], { md: body, depth: extra.depth });
    }
    case "QuizBlock":
      return leaf("quiz", [["#", p.id], ["titre", p.title]]);
    case "Activity":
      return leaf("activite", [["#", p.id]]);
    case "ScenarioBlock":
      return leaf("cas-interactif", [["#", p.id]]);
    case "Widget":
      return leaf("outil-interactif", [["#", p.name]]);
    case "SelfAssessment":
      return leaf("auto-evaluation", [["moment", p.which === "after" ? "apres" : "avant"]]);
    default:
      if (HOSTS[tag]) return leaf(HOSTS[tag], []);
      throw new Error(`bloc inattendu <${tag}> ligne ${line(n)}`);
  }
}

/* ------------------------------------------------------------------ fichiers */
function rootJsx(fn) {
  let found = null;
  const visit = (n) => {
    if (found) return;
    if (ts.isReturnStatement(n) && n.expression) {
      let e = n.expression;
      while (ts.isParenthesizedExpression(e)) e = e.expression;
      found = e;
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(fn);
  return found;
}

function functions() {
  const map = {};
  for (const s of sf.statements) if (ts.isFunctionDeclaration(s) && s.name) map[s.name.text] = s;
  return map;
}

function exported() {
  for (const s of sf.statements) {
    if (ts.isVariableStatement(s)) {
      const d = s.declarationList.declarations[0];
      if (d.initializer && ts.isObjectLiteralExpression(d.initializer)) {
        const o = {};
        for (const pr of d.initializer.properties) {
          if (ts.isPropertyAssignment(pr)) {
            try {
              o[pr.name.getText(sf)] = evalExpr(pr.initializer);
            } catch {
              o[pr.name.getText(sf)] = pr.initializer.getText(sf);
            }
          }
        }
        return o;
      }
    }
  }
  return {};
}

const front = (obj) => {
  const lines = Object.entries(obj)
    .filter(([, v]) => v != null && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(", ")}]` : v}`);
  return lines.length ? `---\n${lines.join("\n")}\n---\n\n` : "";
};

function load(file) {
  sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

const chaptersSrc = readFileSync(path.join(root, "src/data/chapters.ts"), "utf8");
const shortOf = (id) => new RegExp(`"id": "${id}"[\\s\\S]*?"short": "([^"]+)"`).exec(chaptersSrc)[1];

rmSync(out, { recursive: true, force: true });
mkdirSync(path.join(out, "chapitres"), { recursive: true });
mkdirSync(path.join(out, "pages"), { recursive: true });

for (const f of readdirSync(path.join(legacy, "chapters")).sort()) {
  load(path.join(legacy, "chapters", f));
  const n = Number(/ch(\d+)/.exec(f)[1]);
  const id = `ch${n}`;
  const dir = path.join(out, "chapitres", `${String(n).padStart(2, "0")}-${slug(shortOf(id))}`);
  mkdirSync(dir, { recursive: true });
  const fns = functions();
  const meta = exported();
  for (const [tab, fname] of Object.entries(TAB_FN)) {
    const jsx = rootJsx(fns[fname]);
    let md = blocks(ts.isJsxFragment(jsx) ? kids(jsx) : [jsx]).md + "\n";
    if (tab === "sources") md = front({ "references-complementaires": meta.extraRefs }) + md;
    writeFileSync(path.join(dir, TAB_FILES[tab]), md);
  }
}

for (const f of readdirSync(path.join(legacy, "pages")).sort()) {
  load(path.join(legacy, "pages", f));
  const meta = exported();
  const fns = functions();
  const body = fns[Object.keys(fns)[0]];
  const jsx = rootJsx(body);
  const md = front({ titre: meta.title }) + blocks(ts.isJsxFragment(jsx) ? kids(jsx) : [jsx]).md + "\n";
  writeFileSync(path.join(out, "pages", f.replace(/\.tsx$/, ".md")), md);
}

/* ------------------------------------------------------------------ schémas */
rmSync(illus, { recursive: true, force: true });
mkdirSync(illus, { recursive: true });
const pascal = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
for (const fig of figures) {
  const body = fig.source.split("\n").map((l, i) => (i === 0 ? l : l.replace(/^ {10}/, "    "))).join("\n");
  writeFileSync(
    path.join(illus, `${fig.id}.tsx`),
    `/** ${fig.title} */\nexport function ${pascal(fig.id)}() {\n  return (\n    ${body}\n  );\n}\n`
  );
}
writeFileSync(
  path.join(illus, "index.ts"),
  `// Schémas appelés depuis le contenu par :::figure{#identifiant}.\nimport type { ComponentType } from "react";\n` +
    figures.map((f) => `import { ${pascal(f.id)} } from "./${f.id}";`).join("\n") +
    `\n\nexport const schemas: Record<string, ComponentType> = {\n` +
    figures.map((f) => `  "${f.id}": ${pascal(f.id)}`).join(",\n") +
    `\n};\n`
);
console.log(`Converti : ${readdirSync(path.join(out, "chapitres")).length} chapitres, ${readdirSync(path.join(out, "pages")).length} pages, ${figures.length} schémas.`);
