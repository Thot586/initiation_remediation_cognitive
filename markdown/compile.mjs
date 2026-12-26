// Compile le contenu rédigé en Markdown (dossier contenu/) en un arbre JSON que l'application affiche.
// Utilisé par le serveur de développement (vite.config.ts) et par la construction (scripts/build.mjs).
//
// Syntaxe : voir contenu/LISEZMOI.md.

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { directive } from "micromark-extension-directive";
import { directiveFromMarkdown } from "mdast-util-directive";
import { gfmTable } from "micromark-extension-gfm-table";
import { gfmTableFromMarkdown } from "./table.mjs";
import { OUTILS, buildAccueil, buildMadagascar, buildOutils, buildPlan } from "./donnees.mjs";
import { empreinte, listAdaptations, readAdaptation } from "./adaptations.mjs";
import { typo } from "./typo.mjs";

/** Étapes d'un chapitre, dans l'ordre, et le fichier correspondant. Le cours est rangé par le plan du chapitre. */
export const TABS = ["avant", "cours", "exercer", "verifier", "sources"];
export const TAB_FILES = {
  avant: "1-avant.md",
  cours: "2-cours.md",
  exercer: "3-exercer.md",
  verifier: "4-verifier.md",
  sources: "5-sources.md"
};

/* ------------------------------------------------------------------ vocabulaire */
const TONES = { info: "info", attention: "warn", ok: "ok" };
const LEVELS = { fort: "high", moyen: "mid", faible: "low" };
const MOMENTS = { avant: "before", apres: "after", après: "after" };
const HOSTS = {
  sources: "SourcesList",
  examen: "ExamHost",
  revisions: "ReviewHost",
  révisions: "ReviewHost",
  progression: "ProgressHost",
  glossaire: "GlossaryHost",
  bibliographie: "BibliographyHost",
  parcours: "PathMap",
  "legende-frise": "FriseLegend"
};
/** Blocs où l'on n'affiche pas de note en marge pour les références. */
const NO_NOTES = new Set(["table", "summary", "Myth", "Timeline", "ToolCard", "Duo", "CaseCard", "header", "caption", "Reflection"]);
/** Pour les sigles, on exclut en plus les titres et les puces de filtre. */
const NO_TERM_NOTES = new Set([...NO_NOTES, "h1", "h2", "h3", "h4", "chips", "need"]);
/** Contenus exclus de la recherche plein texte. */
const SEARCH_SKIP = new Set(["Reflection", "sources-note"]);

/* ------------------------------------------------------------------ outils */
class ContentError extends Error {}

function attr(node, name) {
  const a = node.attributes || {};
  return a[name] == null ? undefined : String(a[name]);
}

/** Texte brut d'une liste de nœuds compilés (sans les appels de référence). */
export function plain(nodes) {
  let out = "";
  for (const n of nodes || []) {
    if (typeof n === "string") out += n;
    else if (n.k === "Cite") continue;
    else if (n.k === "Term" && !n.c) out += n.p.k;
    else out += plain(n.c);
  }
  return out;
}

function mdText(node) {
  if (node.type === "text") return node.value;
  return (node.children || []).map(mdText).join("");
}

const isLabel = (n) => n.type === "paragraph" && n.data && n.data.directiveLabel;

/* ------------------------------------------------------------------ compilateur d'un fichier */
class FileCompiler {
  constructor(file, shared, source) {
    this.file = file;
    this.source = source; // texte Markdown, pour l'empreinte de chaque fiche
    this.shared = shared; // { citeOrder, seenRefs, seenTerms, search, page, tab, errors }
    this.stack = []; // contextes englobants
  }

  fail(node, msg) {
    const line = node && node.position ? node.position.start.line : "?";
    this.shared.errors.push(`${this.file}:${line} : ${msg}`);
  }

  inside(set) {
    return this.stack.some((s) => set.has(s));
  }

  with(ctx, fn) {
    this.stack.push(ctx);
    try {
      return fn();
    } finally {
      this.stack.pop();
    }
  }

  /** Contenu d'une fiche à identifiant : la recherche y mène, et son empreinte sert aux adaptations. */
  anchored(n, id, fn) {
    if (!id) return fn();
    if (this.shared.hashes.has(id)) this.fail(n, `identifiant en double : ${id}`);
    this.shared.hashes.set(id, empreinte(this.source.slice(n.position.start.offset, n.position.end.offset)));
    const outer = this.anchor;
    this.anchor = id;
    try {
      return fn();
    } finally {
      this.anchor = outer;
    }
  }

  /* ---------- texte et éléments en ligne */
  text(value) {
    const out = [];
    const re = /\[@([^\]]+)\]/g;
    let last = 0;
    let m;
    while ((m = re.exec(value))) {
      if (m.index > last) out.push(typo(value.slice(last, m.index)));
      out.push(this.cite(m[1].split(/;\s*/).map((s) => s.trim().replace(/^@/, ""))));
      last = re.lastIndex;
    }
    if (last < value.length) out.push(typo(value.slice(last)));
    return out;
  }

  cite(ids) {
    const s = this.shared;
    const notes = [];
    const eligible = !this.inside(NO_NOTES) && this.stack.some((x) => x === "p" || x === "li" || x === "dd");
    for (const id of ids) {
      if (!s.citeOrder.includes(id)) s.citeOrder.push(id);
      s.refsUsed.add(id);
      if (eligible && !s.seenRefs.has(id)) {
        s.seenRefs.add(id);
        notes.push(id);
      }
    }
    const p = { ids };
    if (notes.length) p.notes = notes;
    return { k: "Cite", p };
  }

  inline(children) {
    const out = [];
    for (const n of children) {
      switch (n.type) {
        case "text":
          out.push(...this.text(n.value));
          break;
        case "strong":
          out.push({ t: "b", c: this.inline(n.children) });
          break;
        case "emphasis":
          out.push({ t: "i", c: this.inline(n.children) });
          break;
        case "break":
          out.push({ t: "br" });
          break;
        case "link":
          out.push(this.link(n));
          break;
        case "textDirective":
          out.push(this.textDirective(n));
          break;
        default:
          this.fail(n, `élément non pris en charge dans le texte : ${n.type}`);
      }
    }
    return lierAppels(merge(out));
  }

  link(n) {
    const url = n.url;
    const c = this.inline(n.children);
    if (/^https?:/.test(url)) return { t: "a", a: { href: url, target: "_blank", rel: "noopener noreferrer" }, c };
    if (/^mailto:/.test(url)) return { t: "a", a: { href: url }, c };
    // lien interne : identifiant de page (revisions, ch3-cours, ch3-cours#ancre…)
    this.shared.links.push({ to: url, where: this.where(n) });
    return { k: "PageLink", p: { to: url }, c };
  }

  where(n) {
    return `${this.file}:${n.position ? n.position.start.line : "?"}`;
  }

  textDirective(n) {
    const label = n.children || [];
    switch (n.name) {
      case "sigle": {
        const shown = mdText(n);
        const k = attr(n, "k") || shown;
        const note = !this.inside(NO_TERM_NOTES) && !this.shared.seenTerms.has(k);
        if (note) this.shared.seenTerms.add(k);
        this.shared.termsUsed.push({ k, where: this.where(n) });
        const p = { k };
        if (note) p.note = true;
        return shown === k ? { k: "Term", p } : { k: "Term", p, c: this.with("term", () => this.inline(label)) };
      }
      case "preuve": {
        const level = LEVELS[attr(n, "niveau") || ""];
        if (!level) this.fail(n, `:preuve demande niveau=fort, moyen ou faible`);
        return { k: "Pill", p: { level: level || "mid" }, c: this.inline(label) };
      }
      case "sup":
        return { t: "sup", c: this.inline(label) };
      default:
        this.fail(n, `directive en ligne inconnue : :${n.name}`);
        return { t: "span", c: this.inline(label) };
    }
  }

  /* ---------- blocs */
  blocks(children) {
    const out = [];
    for (const n of children) {
      const r = this.block(n);
      if (r == null) continue;
      if (Array.isArray(r)) out.push(...r);
      else out.push(r);
    }
    return out;
  }

  para(n, a) {
    const node = { t: "p", c: this.with("p", () => this.inline(n.children)) };
    if (a) node.a = a;
    this.search(node);
    return node;
  }

  search(node) {
    if (this.inside(SEARCH_SKIP) || this.stack.includes("quiz")) return;
    const t = plain(node.c).replace(/[ \t\r\n]+/g, " ").trim();
    if (t.length >= 12) this.shared.search.push(this.anchor ? { text: t, ancre: this.anchor } : { text: t });
  }

  block(n) {
    switch (n.type) {
      case "paragraph":
        return this.para(n);
      case "heading": {
        if (n.depth === 1) {
          this.fail(n, "un titre de niveau 1 (#) n'est permis qu'en tête de page");
          return null;
        }
        const tag = `h${n.depth}`;
        const node = { t: tag, c: this.with(tag, () => this.inline(n.children)) };
        this.titre = plain(node.c);
        this.search(node);
        return node;
      }
      case "list":
        return { t: n.ordered ? "ol" : "ul", c: n.children.map((li) => this.listItem(li)) };
      case "table":
        return this.table(n);
      case "containerDirective":
        return this.container(n);
      case "leafDirective":
        return this.leaf(n);
      case "thematicBreak":
        this.fail(n, "un trait horizontal (---) n'est permis que dans :::reflexion et :::deux-colonnes");
        return null;
      case "html":
        this.fail(n, "le HTML n'est pas permis dans le contenu : utilisez la syntaxe Markdown ou une directive");
        return null;
      default:
        this.fail(n, `bloc non pris en charge : ${n.type}`);
        return null;
    }
  }

  /** Puce : contenu en ligne si elle ne contient qu'un paragraphe, sinon blocs. */
  itemContent(li, ctx = "li") {
    return this.with(ctx, () => {
      const kids = li.children;
      if (kids.length === 1 && kids[0].type === "paragraph") {
        const c = this.inline(kids[0].children);
        if (!kids.some((k) => k.type === "list")) this.search({ c });
        return c;
      }
      return this.blocks(kids);
    });
  }

  listItem(li) {
    return { t: "li", c: this.itemContent(li) };
  }

  table(n) {
    const [head, ...rows] = n.children;
    const labels = head.children.map((cell) => plain(this.with("table", () => this.inline(cell.children))).trim());
    return this.with("table", () => ({
      k: "TableWrap",
      // Le nom du tableau : le dernier intertitre, ou le titre de la section.
      ...(this.titre ? { p: { nom: this.titre } } : {}),
      c: [
        {
          t: "table",
          a: { className: "data stack" },
          c: [
            { t: "thead", c: [{ t: "tr", c: head.children.map((cell) => ({ t: "th", c: this.inline(cell.children) })) }] },
            {
              t: "tbody",
              c: rows.map((r) => ({
                t: "tr",
                c: r.children.map((cell, i) => {
                  const node = { t: "td", a: { "data-l": labels[i] ?? "" }, c: this.inline(cell.children) };
                  this.search(node);
                  return node;
                })
              }))
            }
          ]
        }
      ]
    }));
  }

  /** Sépare l'étiquette [ … ] d'une directive de son contenu. */
  parts(n) {
    const kids = n.children || [];
    if (kids[0] && isLabel(kids[0])) return { label: kids[0].children, body: kids.slice(1) };
    return { label: null, body: kids };
  }

  labelNodes(n, label, ctx) {
    if (!label) return null;
    return this.with(ctx, () => this.inline(label));
  }

  /** Puces de la forme « **Terme** reste du texte » : renvoie [terme, contenu]. */
  leadItems(n, list, ddCtx = "dd") {
    if (!list || list.type !== "list") {
      this.fail(n, `:::${n.name} attend une liste à puces`);
      return [];
    }
    return list.children.map((li) => {
      const [first, ...rest] = li.children;
      if (!first || first.type !== "paragraph" || first.children[0]?.type !== "strong") {
        this.fail(li, `chaque puce de :::${n.name} doit commencer par un terme en gras (**…**)`);
        return [[], []];
      }
      const term = this.with("dt", () => this.inline(first.children[0].children));
      const after = first.children.slice(1);
      if (after[0] && after[0].type === "text") after[0] = { ...after[0], value: after[0].value.replace(/^\s*:?\s*/, "") };
      const restNodes = after.filter((x) => !(x.type === "text" && x.value === ""));
      const desc = this.with(ddCtx, () => {
        const inl = this.inline(restNodes);
        if (!rest.length) return inl;
        return [{ t: "p", c: inl }, ...this.blocks(rest)];
      });
      return [term, desc];
    });
  }

  dl(n, list, ctx = "dd") {
    const items = this.leadItems(n, list, ctx);
    const out = [];
    for (const [dt, dd] of items) {
      out.push({ t: "dt", c: dt });
      out.push({ t: "dd", c: dd });
      this.search({ c: dd });
    }
    return out;
  }

  /** Contenu d'un encadré : un paragraphe unique s'affiche sans balise <p>. */
  body(body) {
    if (body.length === 1 && body[0].type === "paragraph") {
      const node = { c: this.with("p", () => this.inline(body[0].children)) };
      this.search(node);
      return node.c;
    }
    return this.blocks(body);
  }

  /** Coupe le contenu au premier trait horizontal (---). */
  splitAtBreak(body) {
    const i = body.findIndex((x) => x.type === "thematicBreak");
    return i < 0 ? [body, null] : [body.slice(0, i), body.slice(i + 1)];
  }

  container(n) {
    const { label, body } = this.parts(n);
    const id = attr(n, "id");
    switch (n.name) {
      case "essentiel":
        return { k: "Essentiel", c: this.blocks(body) };
      case "a-retenir": {
        const c = this.blocks(body);
        const list = c.find((x) => x.t === "ul" || x.t === "ol");
        if (list) this.shared.takeaways.push(...list.c.map((li) => plain(li.c).replace(/[ \t\r\n]+/g, " ").trim()));
        return { k: "KeyTakeaways", c };
      }
      case "objectifs": {
        const list = body.find((x) => x.type === "list");
        if (!list) this.fail(n, ":::objectifs attend une liste");
        return { k: "Objectives", c: list ? list.children.map((li) => this.listItem(li)) : [] };
      }
      case "accordeon": {
        if (!label) this.fail(n, ":::accordeon demande un titre : :::accordeon[Titre]");
        const p = { title: { $: this.labelNodes(n, label, "summary") || [] } };
        if (id) p.id = id;
        const sub = attr(n, "sous-titre");
        if (sub) p.sub = typo(sub);
        if (n.attributes && "ouvert" in n.attributes) p.open = true;
        return this.anchored(n, id, () => {
          this.search({ c: p.title.$ });
          // Le titre d'une section repliable est un vrai titre : h2, puis h3 pour une section dans une section.
          this.accDepth = (this.accDepth || 0) + 1;
          p.level = Math.min(this.accDepth + 1, 4);
          const dehors = this.titre;
          this.titre = plain(p.title.$);
          const c = this.blocks(body);
          this.titre = dehors;
          this.accDepth--;
          return { k: "Accordion", p, c };
        });
      }
      case "idee-recue": {
        const claim = this.labelNodes(n, label, "Myth");
        return this.with("Myth", () => ({ k: "Myth", p: { claim: { $: claim || [] } }, c: this.body(body) }));
      }
      case "encadre": {
        const ton = attr(n, "ton") || "info";
        if (!TONES[ton]) this.fail(n, `ton inconnu « ${ton} » (info, attention ou ok)`);
        const p = { tone: TONES[ton] || "info" };
        if (label) p.title = { $: this.labelNodes(n, label, "callout-title") };
        return { k: "Callout", p, c: this.body(body) };
      }
      case "figure": {
        if (!id) this.fail(n, ":::figure demande l'identifiant du schéma : :::figure{#nom}");
        this.shared.figures.push({ id, where: this.where(n) });
        const p = {};
        const caption = body.filter((x) => x.type === "paragraph");
        if (caption.length) p.caption = { $: this.with("caption", () => this.inline(caption[0].children)) };
        if (caption.length > 1 || body.length > caption.length) this.fail(n, "la légende d'une figure tient en un seul paragraphe");
        return { k: "Figure", p, c: [{ k: "Illustration", p: { id } }] };
      }
      case "animation": {
        if (!id) this.fail(n, ":::animation demande l'identifiant de l'animation : :::animation{#nom}");
        this.shared.animations.push({ id, where: this.where(n) });
        const p = { id };
        const caption = body.filter((x) => x.type === "paragraph");
        if (caption.length) p.caption = { $: this.with("caption", () => this.inline(caption[0].children)) };
        return { k: "Animation", p };
      }
      case "voir-plus":
        return { k: "SeeMore", p: { label: label ? typo(label.map(mdText).join("")) : "Voir plus" }, c: this.blocks(body) };
      case "dire-autrement": {
        const list = body.find((x) => x.type === "list");
        if (!list) {
          this.fail(n, ":::dire-autrement attend une liste « à éviter → à dire »");
          return null;
        }
        return {
          k: "SayList",
          c: list.children.map((li) => {
            const nodes = li.children[0]?.children || [];
            const [no, yes] = splitInline(nodes, "→");
            if (!yes) this.fail(li, "chaque puce de :::dire-autrement contient une flèche → entre les deux formulations");
            return { k: "Say", p: { no: { $: this.with("p", () => this.inline(no)) }, yes: { $: this.with("p", () => this.inline(yes || [])) } } };
          })
        };
      }
      case "etapes": {
        const list = body.find((x) => x.type === "list");
        if (!list) {
          this.fail(n, ":::etapes attend une liste numérotée");
          return null;
        }
        return {
          k: "Steps",
          c: this.leadItems(n, list, "li").map(([t, d]) => {
            this.search({ c: d });
            return { k: "Step", p: { title: plain(t) }, c: d };
          })
        };
      }
      case "cas": {
        const p = { title: { $: this.labelNodes(n, label, "CaseCard") || [] } };
        if (n.attributes && "fictif" in n.attributes) p.fictif = true;
        return this.with("CaseCard", () => ({ k: "CaseCard", p, c: this.blocks(body) }));
      }
      case "deux-colonnes": {
        const [a, b] = this.splitAtBreak(body);
        if (!b) this.fail(n, ":::deux-colonnes : séparez les deux colonnes par une ligne ---");
        return this.with("Duo", () => ({ k: "Duo", c: [{ t: "div", c: this.blocks(a) }, { t: "div", c: this.blocks(b || []) }] }));
      }
      case "definitions":
        return { k: "Definitions", c: this.dl(n, body.find((x) => x.type === "list")) };
      case "filtres": {
        const list = body.find((x) => x.type === "list");
        const options = (list ? list.children : []).map((li) => {
          const t = mdText(li).trim();
          const i = t.indexOf(":");
          return [t.slice(0, i).trim(), typo(t.slice(i + 1).trim())];
        });
        const p = { group: attr(n, "groupe") || "", label: label ? typo(label.map(mdText).join("")) : "", options };
        if (attr(n, "initial")) p.initial = attr(n, "initial");
        if (!p.group) this.fail(n, ":::filtres demande groupe=…");
        return { k: "FilterChips", p };
      }
      case "frise": {
        const group = attr(n, "groupe") || "";
        return this.with("Timeline", () => ({
          k: "Timeline",
          c: body.map((x) => {
            if (x.type !== "containerDirective" || x.name !== "accordeon") {
              this.fail(x, "une :::frise ne contient que des :::accordeon[…]{date=… filtres=…}");
              return null;
            }
            const year = attr(x, "date") || "";
            const tags = attr(x, "filtres") || "";
            const acc = this.container({ ...x, attributes: Object.fromEntries(Object.entries(x.attributes || {}).filter(([k]) => k !== "date" && k !== "filtres")) });
            return { k: "TimelineItem", p: { group, year, tags }, c: [acc] };
          }).filter(Boolean)
        }));
      }
      case "outils": {
        const group = attr(n, "groupe") || "";
        return {
          k: "ToolGrid",
          c: body.map((x) => {
            if (x.type === "containerDirective" && x.name === "famille") return this.toolFamily(x, group);
            if (x.type !== "containerDirective" || x.name !== "outil") {
              this.fail(x, "une :::outils ne contient que des :::outil[…] ou des :::famille[…]");
              return null;
            }
            return this.tool(x, group);
          }).filter(Boolean)
        };
      }
      case "outil":
        return this.tool(n, attr(n, "groupe") || "");
      case "reflexion": {
        const [q, a] = this.splitAtBreak(body);
        const p = {};
        if (attr(n, "titre")) p.title = typo(attr(n, "titre"));
        return this.with("Reflection", () => {
          const [first, ...extra] = q;
          if (!first || first.type !== "paragraph") this.fail(n, ":::reflexion commence par la question, en un paragraphe");
          p.prompt = { $: this.inline(first && first.type === "paragraph" ? first.children : []) };
          if (id) p.noteId = id;
          if (a) {
            const ap = a.filter((x) => x.type === "paragraph");
            p.answer = { $: this.inline(ap[0] ? ap[0].children : []) };
            p.answerLabel = attr(n, "bouton") ? typo(attr(n, "bouton")) : "Voir une proposition de réponse";
          }
          const node = { k: "Reflection", p };
          if (extra.length) this.stack.pop(), (node.c = this.blocks(extra)), this.stack.push("Reflection");
          return node;
        });
      }
      case "petit":
        return body.map((x) => (x.type === "paragraph" ? this.para(x, { className: "small" }) : this.block(x)));
      case "note-sources":
        return this.with("sources-note", () => body.map((x) => (x.type === "paragraph" ? this.para(x, { className: "sources-note" }) : this.block(x))));
      default:
        this.fail(n, `bloc inconnu : :::${n.name}`);
        return null;
    }
  }

  /** Famille d'outils : un titre h3, puis ses fiches. Elle disparaît quand le filtre n'en garde aucune. */
  toolFamily(x, group) {
    const { label, body } = this.parts(x);
    if (!label) this.fail(x, ":::famille demande un titre : :::famille[Titre]");
    const cards = body.map((y) => {
      if (y.type !== "containerDirective" || y.name !== "outil") {
        this.fail(y, "une :::famille ne contient que des :::outil[…]");
        return null;
      }
      const card = this.tool(y, group);
      card.p.level = 4;
      return card;
    }).filter(Boolean);
    const p = { group, tags: [...new Set(cards.flatMap((k) => k.p.tags.split(/\s+/)))].join(" "), title: { $: this.labelNodes(x, label, "h3") || [] } };
    const sub = attr(x, "sous-titre");
    if (sub) p.sub = typo(sub);
    return { k: "ToolFamily", p, c: cards };
  }

  tool(x, group) {
    const { label, body } = this.parts(x);
    const p = {
      group,
      tags: attr(x, "filtres") || "",
      name: { $: this.labelNodes(x, label, "ToolCard") || [] }
    };
    const need = attr(x, "besoin");
    if (need) p.need = typo(need);
    const id = attr(x, "id");
    if (id) p.id = id;
    else this.fail(x, ":::outil demande un identifiant : :::outil[Nom]{#ch4-nom …}");
    return this.anchored(x, id, () => this.with("ToolCard", () => ({ k: "ToolCard", p, c: [{ t: "dl", c: this.dl(x, body.find((y) => y.type === "list")) }] })));
  }

  leaf(n) {
    const id = attr(n, "id");
    const need = () => {
      if (!id) this.fail(n, `::${n.name} demande un identifiant : ::${n.name}{#…}`);
      return id || "";
    };
    switch (n.name) {
      case "quiz": {
        const p = { id: need() };
        if (attr(n, "titre")) p.title = typo(attr(n, "titre"));
        this.shared.quizzes.push({ id: p.id, where: this.where(n) });
        return { k: "QuizBlock", p };
      }
      case "activite":
        this.shared.activities.push({ id: need(), where: this.where(n) });
        return { k: "Activity", p: { id } };
      case "cas-interactif":
        this.shared.scenarios.push({ id: need(), where: this.where(n) });
        this.shared.ancres.push(`cas-${id}`);
        return { t: "div", a: { id: `cas-${id}` }, c: [{ k: "ScenarioBlock", p: { id } }] };
      case "outil-interactif": {
        const name = need();
        this.shared.ancres.push(`outil-${name}`);
        return { t: "div", a: { id: `outil-${name}` }, c: [{ k: "Widget", p: { name } }] };
      }
      case "auto-evaluation": {
        const m = MOMENTS[attr(n, "moment") || ""];
        if (!m) this.fail(n, "::auto-evaluation demande moment=avant ou moment=apres");
        return { k: "SelfAssessment", p: { which: m || "before" } };
      }
      case "figure":
        this.shared.figures.push({ id: need(), where: this.where(n) });
        return { k: "Figure", p: {}, c: [{ k: "Illustration", p: { id } }] };
      case "animation":
        this.shared.animations.push({ id: need(), where: this.where(n) });
        return { k: "Animation", p: { id } };
      default:
        if (HOSTS[n.name]) return { k: HOSTS[n.name] };
        this.fail(n, `élément inconnu : ::${n.name}`);
        return null;
    }
  }

  /** En-tête de page : titre de niveau 1 suivi d'un paragraphe d'introduction. */
  pageBody(children, pageId) {
    const out = [];
    let i = 0;
    if (children[0] && children[0].type === "heading" && children[0].depth === 1) {
      const h1 = { t: "h1", a: { id: `${pageId}-titre` }, c: this.with("h1", () => this.inline(children[0].children)) };
      const head = { t: "header", a: { className: "pagehead" }, c: [h1] };
      i = 1;
      if (children[1] && children[1].type === "paragraph") {
        head.c.push(this.with("header", () => this.para(children[1], { className: "lede" })));
        i = 2;
      }
      out.push(head);
    }
    out.push(...this.blocks(children.slice(i)));
    return out;
  }
}

/** Coupe une suite de nœuds mdast en ligne au premier séparateur trouvé dans un texte. */
function splitInline(nodes, sep) {
  const left = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.type === "text" && n.value.includes(sep)) {
      const j = n.value.indexOf(sep);
      const a = n.value.slice(0, j).replace(/\s+$/, "");
      const b = n.value.slice(j + sep.length).replace(/^\s+/, "");
      if (a) left.push({ ...n, value: a });
      const right = [];
      if (b) right.push({ ...n, value: b });
      right.push(...nodes.slice(i + 1));
      return [left, right];
    }
    left.push(n);
  }
  return [left, null];
}

/** Fusionne les chaînes adjacentes. */
function merge(nodes) {
  const out = [];
  for (const n of nodes) {
    if (typeof n === "string" && typeof out[out.length - 1] === "string") out[out.length - 1] += n;
    else if (n !== "") out.push(n);
  }
  return out;
}

/** Retire et renvoie le dernier mot d'une suite (ou son dernier élément, s'il est court). */
function detacherMot(out) {
  const last = out[out.length - 1];
  if (typeof last === "string") {
    const m = /[^ \n]+[ \n]*$/.exec(last);
    if (!m) return null;
    if (m.index) out[out.length - 1] = last.slice(0, m.index);
    else out.pop();
    return m[0];
  }
  if (last?.t === "b" || last?.t === "i") {
    const c = [...last.c];
    const mot = detacherMot(c);
    if (mot == null) return null;
    out[out.length - 1] = { ...last, c };
    if (!c.length) out.pop();
    return { ...last, c: [mot] };
  }
  return last && plain([last]).length <= 24 ? out.pop() : null;
}

/** Un appel de référence ne passe jamais seul à la ligne : lié au mot qui précède et à la ponctuation qui suit. */
function lierAppels(nodes) {
  if (!nodes.some((n) => n.k === "Cite")) return nodes;
  const rest = [...nodes];
  const out = [];
  while (rest.length) {
    const n = rest.shift();
    if (n.k !== "Cite") {
      out.push(n);
      continue;
    }
    const group = [n];
    while (rest[0]?.k === "Cite") group.push(rest.shift());
    const suite = typeof rest[0] === "string" ? /^[.,;:!?…»)\u202F\u00A0]+/.exec(rest[0])?.[0] : undefined;
    if (suite) {
      group.push(suite);
      rest[0] = rest[0].slice(suite.length);
      if (!rest[0]) rest.shift();
    }
    const mot = detacherMot(out);
    if (mot != null) group.unshift(mot);
    out.push({ t: "span", a: { "data-colle": "" }, c: group });
  }
  return out;
}

/* ------------------------------------------------------------------ redites */
const MOTS_VIDES = new Set("les des une aux ses son leur leurs que qui pour par sur dans avec sans est sont pas plus tout toute tous toutes cette ces".split(" "));
/* « Cinq époques » redit « 5 époques ». */
const NOMBRES = Object.fromEntries("un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze".split(" ").map((m, i) => [m, String(i + 1)]));
/** Mots porteurs de sens d'un texte, sans accents, majuscules ni pluriel ; les nombres en chiffres. */
const mots = (t) =>
  (t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/\p{L}+|\d+/gu) ?? [])
    .filter((m) => (m.length > 2 || /\d/.test(m)) && !MOTS_VIDES.has(m))
    .map((m) => NOMBRES[m] ?? m.replace(/(?<=\p{L}{3})[sx]$/u, ""));

/**
 * Le titre long et le sous-titre d'une fiche ne restent que s'ils disent autre chose. Un titre long le répète aussi
 * s'il reprend des mots du titre et n'en ajoute pas plus qu'il n'en reprend, 2 au plus : il part.
 */
export function sansRedite(fiche) {
  const titre = new Set(mots(fiche.titre));
  const dit = new Set(mots(`${fiche.titre} ${fiche.resume}`));
  const neufs = (t) => mots(t).filter((m) => !dit.has(m)).length;
  const long = plain(fiche.titreLong);
  const repris = new Set(mots(long).filter((m) => titre.has(m))).size;
  if (neufs(long) > Math.min(2, repris)) for (const m of mots(long)) dit.add(m);
  else fiche.titreLong = [];
  if (fiche.sousTitre && !neufs(fiche.sousTitre)) delete fiche.sousTitre;
}

/* ------------------------------------------------------------------ lecture des fichiers */
export function readFront(src) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) return { front: {}, body: src, offset: 0 };
  const front = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = /^([\w-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!mm) continue;
    let v = mm[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    else v = v.replace(/^["']|["']$/g, "");
    front[mm[1]] = v;
  }
  // on garde les numéros de ligne exacts pour les messages d'erreur
  const offset = m[0].split("\n").length - 1;
  return { front, body: "\n".repeat(offset) + src.slice(m[0].length), offset };
}

export function parseMarkdown(src) {
  return fromMarkdown(src, {
    extensions: [directive(), gfmTable()],
    mdastExtensions: [directiveFromMarkdown(), gfmTableFromMarkdown()]
  });
}

function newShared(page) {
  return {
    page,
    citeOrder: [],
    seenRefs: new Set(),
    seenTerms: new Set(),
    refsUsed: new Set(),
    termsUsed: [],
    quizzes: [],
    activities: [],
    scenarios: [],
    figures: [],
    animations: [],
    links: [],
    ancres: [], // cas et outils interactifs, où un lien peut mener
    takeaways: [],
    hashes: new Map(),
    search: [],
    errors: []
  };
}

const rel = (root, f) => path.relative(root, f).split(path.sep).join("/");

function readJson(file, where, errors) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    errors.push(`${where} : ${e.code === "ENOENT" ? "fichier manquant" : "JSON illisible : " + e.message}`);
    return null;
  }
}

/** Range le cours : l'essentiel, les fiches (accordéons et outils), et le reste dans l'ordre. */
function splitCourse(nodes, where, errors) {
  let essentiel = null;
  const fiches = new Map();
  const runs = [[]]; // suites de nœuds hors accordéon et hors essentiel
  for (const n of nodes) {
    if (n.k === "Essentiel") essentiel = n.c;
    else if (n.k === "Accordion") {
      if (!n.p.id) errors.push(`${where} : chaque section du cours demande un identifiant : :::accordeon[Titre]{#…}`);
      else fiches.set(n.p.id, { titreLong: n.p.title.$, ...(n.p.sub ? { sousTitre: n.p.sub } : {}), corps: n.c, adaptations: [] });
      runs.push([]);
    } else runs[runs.length - 1].push(n);
  }
  if (!essentiel) errors.push(`${where} : bloc :::essentiel manquant`);
  // La suite qui porte les fiches outils forme la fiche « @outils » ; son intertitre en devient le titre long.
  const tools = runs.findIndex((r) => r.some((n) => n.k === "ToolGrid"));
  if (tools >= 0) {
    const [first, ...rest] = runs[tools];
    const titled = first.t === "h2";
    fiches.set(OUTILS, { titreLong: titled ? first.c : [], corps: titled ? rest : runs[tools], adaptations: [] });
    runs[tools] = [];
  }
  return { essentiel: essentiel ?? [], fiches, coursReste: runs.flat() };
}

/** Ajoute à la fiche (ou à la carte d'outil) son adaptation publiée ; contrôle aussi les brouillons. */
function compileAdaptation({ root, file, pays }, ficheId, chapter, collect, search) {
  const where = rel(root, file);
  const shared = newShared(chapter.id);
  const { front, body } = readAdaptation(file, readFront, where, shared.errors);
  const published = front.etat === "publiee";
  if (published) shared.citeOrder = chapter.citeOrder;
  const corps = new FileCompiler(where, shared, body).blocks(parseMarkdown(body).children);
  collect(shared);
  if (!published) return;
  const adaptation = {
    pays,
    langue: front.langue,
    auteur: typo(front.auteur || ""),
    ...(front.relecteur ? { relecteur: typo(front.relecteur) } : {}),
    date: front.date,
    etat: front.etat,
    aRevoir: front.empreinte !== chapter.hashes.get(ficheId),
    corps
  };
  chapter.adaptees.add(ficheId);
  const fiche = chapter.fiches.get(ficheId);
  if (fiche) fiche.adaptations.push(adaptation);
  else {
    const card = findNode([...chapter.fiches.values()].flatMap((f) => f.corps), (n) => n.p?.id === ficheId);
    if (card) (card.p.adaptations ??= []).push(adaptation);
  }
  for (const e of shared.search) search.push({ page: chapter.id, tab: "cours", ancre: ficheId, text: e.text });
}

function findNode(nodes, test) {
  for (const n of nodes) {
    if (typeof n === "string") continue;
    if (test(n)) return n;
    const found = n.c && findNode(n.c, test);
    if (found) return found;
  }
  return null;
}

/**
 * Compile tout le dossier de contenu.
 * @param {string} root dossier contenu/
 */
export function compileContent(root) {
  const chapters = {};
  const pages = {};
  const search = [];
  const errors = [];
  const usage = { refs: new Set(), terms: [], quizzes: [], activities: [], scenarios: [], figures: [], animations: [], links: [] };
  const files = [];
  const adaptations = listAdaptations(root);
  const hashes = new Map(); // empreinte de chaque fiche
  const ficheChapters = new Map(); // chapitre de chaque fiche
  const adaptees = new Set(); // fiches qui ont une adaptation publiée
  const ancres = new Map(); // ancres de chaque chapitre

  const collect = (s) => {
    errors.push(...s.errors);
    s.refsUsed.forEach((r) => usage.refs.add(r));
    for (const k of ["terms", "quizzes", "activities", "scenarios", "figures", "animations", "links"]) usage[k].push(...s[k === "terms" ? "termsUsed" : k]);
  };

  const chapDir = path.join(root, "chapitres");
  const dirs = readdirSync(chapDir).filter((d) => statSync(path.join(chapDir, d)).isDirectory()).sort();
  for (const d of dirs) {
    const m = /^(\d+)/.exec(d);
    if (!m) continue;
    const id = `ch${Number(m[1])}`;
    const shared = newShared(id);
    const tabs = {};
    let extraRefs = [];
    for (const tab of TABS) {
      const file = path.join(chapDir, d, TAB_FILES[tab]);
      files.push(file);
      let src;
      try {
        src = readFileSync(file, "utf8");
      } catch {
        errors.push(`${rel(root, file)} : fichier manquant`);
        tabs[tab] = [];
        continue;
      }
      const { front, body } = readFront(src);
      if (tab === "sources" && front["references-complementaires"]) extraRefs = [].concat(front["references-complementaires"]);
      const fc = new FileCompiler(rel(root, file), shared, body);
      shared.tab = tab;
      const before = shared.search.length;
      tabs[tab] = fc.blocks(parseMarkdown(body).children);
      for (const entry of shared.search.splice(before)) search.push({ page: id, tab, ...entry });
    }
    extraRefs.forEach((r) => shared.refsUsed.add(r));
    collect(shared);

    const planFile = path.join(chapDir, d, "plan.json");
    files.push(planFile);
    const where = rel(root, planFile);
    const { essentiel, fiches, coursReste } = splitCourse(tabs.cours, rel(root, path.join(chapDir, d, TAB_FILES.cours)), errors);
    delete tabs.cours;
    ancres.set(id, new Set(["avant", "cours", "outils", "exercer", "verifier", "sources", ...shared.ancres, ...shared.hashes.keys()]));
    const chapter = { id, citeOrder: shared.citeOrder, fiches, hashes: shared.hashes, adaptees };
    for (const [ficheId, hash] of shared.hashes) {
      hashes.set(ficheId, hash);
      ficheChapters.set(ficheId, id);
      for (const a of adaptations.get(ficheId) ?? []) {
        files.push(a.file);
        compileAdaptation({ root, ...a }, ficheId, chapter, collect, search);
      }
    }
    const plan = buildPlan(readJson(planFile, where, errors), fiches, typo, where, errors);
    for (const fiche of plan.groupes.flatMap((g) => g.fiches)) if (fiche.titre) sansRedite(fiche);
    search.push({ page: id, tab: "cours", text: `${plan.question} ${plan.cle}` });
    for (const f of plan.groupes.flatMap((g) => g.fiches)) if (f.titre) search.push({ page: id, tab: "cours", ancre: f.id, text: `${f.titre}. ${f.resume}` });
    chapters[id] = { id, citeOrder: shared.citeOrder, extraRefs, takeaways: shared.takeaways, tabs, plan, essentiel, coursReste };
  }
  for (const [ficheId, list] of adaptations) {
    if (!hashes.has(ficheId)) for (const a of list) errors.push(`${rel(root, a.file)} : aucune fiche « ${ficheId} » dans le cours`);
  }

  const pageDir = path.join(root, "pages");
  for (const f of readdirSync(pageDir).filter((x) => x.endsWith(".md")).sort()) {
    const id = f.replace(/\.md$/, "");
    const file = path.join(pageDir, f);
    files.push(file);
    const { front, body } = readFront(readFileSync(file, "utf8"));
    const shared = newShared(id);
    const fc = new FileCompiler(rel(root, file), shared, body);
    const tree = parseMarkdown(body);
    const nodes = fc.pageBody(tree.children, id);
    for (const entry of shared.search) search.push({ page: id, ...entry });
    collect(shared);
    pages[id] = { id, title: typo(front.titre || id), citeOrder: shared.citeOrder, body: nodes };
  }

  const accueilFile = path.join(root, "accueil.json");
  const outilsFile = path.join(root, "outils.json");
  files.push(accueilFile, outilsFile);
  const madagascarFile = path.join(root, "madagascar.json");
  files.push(madagascarFile);
  const existe = (vers) => {
    const [page, ancre] = vers.split("#");
    return ancre ? Boolean(ancres.get(page)?.has(ancre)) : page === "madagascar" || page in pages || page in chapters;
  };
  const accueil = buildAccueil(readJson(accueilFile, "accueil.json", errors), chapters, existe, typo, "accueil.json", errors);
  const outils = buildOutils(readJson(outilsFile, "outils.json", errors) ?? [], ficheChapters, typo, "outils.json", errors);
  const madagascar = buildMadagascar(readJson(madagascarFile, "madagascar.json", errors), { outils, ficheChapters, adaptees }, typo, "madagascar.json", errors);

  // La recherche compare des mots tapés au clavier : sans les gluons posés par la typographie.
  for (const e of search) e.text = e.text.replaceAll("\u2060", "");
  return { content: { chapters, pages, accueil, outils, madagascar, search }, errors, usage, files, hashes };
}
