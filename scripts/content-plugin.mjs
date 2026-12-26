// Module virtuel « virtual:contenu » : le contenu Markdown compilé (markdown/compile.mjs).
// Pour le navigateur, le contenu est découpé : app.js porte ce que toutes les pages partagent, chaque page a son
// fichier de données (window.__rcPage) avec son texte, ses questions, ses références, ses cas et ses outils.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { compileContent } from "../markdown/compile.mjs";

export const CONTENT_ID = "virtual:contenu";

/** Extension esbuild (construction). */
export function esbuildContent(root) {
  const dir = path.join(root, "contenu");
  return {
    name: "contenu",
    setup(build) {
      build.onResolve({ filter: /^virtual:contenu$/ }, () => ({ path: "contenu", namespace: "contenu" }));
      build.onLoad({ filter: /.*/, namespace: "contenu" }, () => {
        const r = compileContent(dir);
        if (r.errors.length) return { errors: r.errors.map((text) => ({ text })) };
        // L'index de recherche n'est pas dans le script principal : fichier à part, chargé à la première recherche.
        return { contents: `export default ${JSON.stringify({ ...r.content, search: [] })};`, loader: "js", watchFiles: r.files };
      });
    }
  };
}

/** Contenu commun à toutes les pages : les plans sans le texte des fiches, les titres des pages. */
function commun({ chapters, pages }) {
  const vide = (fiche) => ({ ...fiche, titreLong: [], sousTitre: undefined, corps: [], adaptations: [] });
  return {
    chapters: Object.fromEntries(
      Object.values(chapters).map((c) => [
        c.id,
        { ...c, tabs: {}, essentiel: [], coursReste: [], plan: { ...c.plan, groupes: c.plan.groupes.map((g) => ({ ...g, fiches: g.fiches.map(vide) })) } }
      ])
    ),
    pages: Object.fromEntries(Object.values(pages).map((p) => [p.id, { ...p, citeOrder: [], body: [] }])),
    accueil: { titre: "", chapo: "", sujets: [], pratique: { titre: "", groupes: [] }, madagascar: {} },
    outils: [],
    madagascar: {},
    search: []
  };
}

/** Les composants appelés par une partie du contenu, avec leurs propriétés. */
function appels(arbre, out = []) {
  if (Array.isArray(arbre)) for (const n of arbre) appels(n, out);
  else if (arbre && typeof arbre === "object") {
    if (typeof arbre.k === "string") out.push(arbre);
    Object.values(arbre).forEach((v) => appels(v, out));
  }
  return out;
}

/**
 * Découpage pour le navigateur.
 * @param root racine du dépôt
 * @param content contenu compilé (compileContent)
 * @returns {{ plugin, page(id: string): object }} l'extension esbuild de app.js, et les données d'une page
 */
export function decouper(root, content) {
  const dir = path.join(root, "contenu/donnees");
  const lire = (f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"));
  const questions = readdirSync(path.join(dir, "questions")).flatMap((f) => lire(`questions/${f}`));
  const refs = lire("refs.json");
  const flashcards = lire("flashcards.json");
  const scenarios = lire("scenarios.json");

  // Sans son texte, une question garde ce qui sert aux comptes (banques, révisions du jour) sur toutes les pages.
  const sansTexte = (q) => ({ id: q.id, set: q.set, ch: q.ch, type: q.type, q: "", explain: "", options: [], items: [], pairs: [], answer: q.type === "multi" ? [] : 0 });
  const MODULES = {
    refs: () => "window.__rcPage.refs",
    questions: (f) => `${JSON.stringify(lire(f).map(sansTexte))}.map((q) => window.__rcPage.questions[q.id] || q)`,
    flashcards: () => `window.__rcPage.flashcards || ${JSON.stringify(flashcards.map((c) => ({ id: c.id, ch: c.ch, q: "", a: "" })))}`,
    scenarios: () => "window.__rcPage.scenarios",
    programs: () => "window.__rcPage.programs || []",
    dice: () => 'window.__rcPage.dice || {"troubles":[],"situations":[]}',
    erfcs: () => 'window.__rcPage.erfcs || {"domaines":[],"items":[]}'
  };

  const plugin = {
    name: "contenu-navigateur",
    setup(build) {
      build.onResolve({ filter: /^virtual:contenu$/ }, () => ({ path: "contenu", namespace: "contenu" }));
      build.onLoad({ filter: /.*/, namespace: "contenu" }, () => ({
        contents: `const c = ${JSON.stringify(commun(content))}, d = window.__rcPage;
if (d.chapitre) c.chapters[d.chapitre.id] = d.chapitre;
if (d.page) c.pages[d.page.id] = d.page;
for (const k of ["accueil", "outils", "madagascar"]) if (d[k]) c[k] = d[k];
export default c;`,
        loader: "js"
      }));
      build.onLoad({ filter: /contenu[\\/]donnees[\\/].*\.json$/ }, (a) => {
        const f = path.relative(dir, a.path).split(path.sep).join("/");
        const module = MODULES[f.startsWith("questions/") ? "questions" : f.replace(".json", "")];
        return module ? { contents: `export default ${module(f)};`, loader: "js", watchFiles: [a.path] } : null;
      });
    }
  };

  /** Ce qu'il faut à une page en plus de app.js, d'après ce que son contenu appelle. */
  function page(id) {
    const chapitre = content.chapters[id];
    const texte = content.pages[id];
    const data = { refs: {}, questions: {}, scenarios: {} };
    if (chapitre) data.chapitre = chapitre;
    if (texte) data.page = texte;
    if (id === "accueil") data.accueil = content.accueil;
    if (id === "madagascar") Object.assign(data, { outils: content.outils, madagascar: content.madagascar });

    const veut = new Set(); // questions dont la page montre le texte
    const prendre = (test) => questions.filter(test).forEach((q) => veut.add(q.id));
    if (chapitre) prendre((q) => q.ch === id && (q.set === "pre" || q.set === "post"));
    for (const { k, p } of appels([chapitre, texte])) {
      if (k === "Activity") veut.add(p.id);
      else if (k === "QuizBlock") {
        const [, ch, set] = /^(ch\d+)-(pre|post)$/.exec(p.id) ?? [];
        if (ch) prendre((q) => q.ch === ch && (q.set === "pre" || q.set === set));
        else prendre((q) => q.set === (p.id === "bilan1" ? "bilan" : p.id));
        if (p.id === "final") prendre((q) => q.set === "pos");
      } else if (k === "ExamHost") prendre((q) => q.set === "pos" || q.set === "final");
      else if (k === "ReviewHost") {
        prendre(() => true);
        data.flashcards = flashcards;
      } else if (k === "ScenarioBlock") data.scenarios[p.id] = scenarios[p.id];
      else if (k === "BibliographyHost") data.refs = refs;
      else if (k === "Widget" && p.name === "chooser") data.programs = lire("programs.json");
      else if (k === "Widget" && (p.name === "dice" || p.name === "erfcs")) data[p.name] = lire(`${p.name}.json`);
    }
    for (const q of questions) if (veut.has(q.id)) data.questions[q.id] = q;

    const cites = [chapitre, texte].flatMap((c) => (c ? [...c.citeOrder, ...(c.extraRefs ?? [])] : []));
    for (const r of [...cites, ...Object.values(data.questions).flatMap((q) => q.ref ?? [])]) data.refs[r] = refs[r];
    return data;
  }

  return { plugin, page };
}

/** Script qui pose les données d'une page. */
export const pageScript = (data) => `window.__rcPage=JSON.parse(${JSON.stringify(JSON.stringify(data)).replace(/</g, "\\u003c")});`;

/** Extension Vite (serveur de développement) : recompile et recharge la page à chaque modification d'un fichier .md. */
export function viteContent(root) {
  const dir = path.join(root, "contenu");
  const resolved = "\0" + CONTENT_ID;
  return {
    name: "contenu",
    resolveId(id) {
      return id === CONTENT_ID ? resolved : null;
    },
    load(id) {
      if (id !== resolved) return null;
      const r = compileContent(dir);
      for (const e of r.errors) this.warn(e);
      return `export default ${JSON.stringify({ ...r.content, search: [] })};`;
    },
    // En développement, l'index de recherche est posé directement dans la page.
    transformIndexHtml() {
      const r = compileContent(dir);
      return [{ tag: "script", children: searchScript(r.content.search), injectTo: "head" }];
    },
    configureServer(server) {
      server.watcher.add(dir);
      const reload = (file) => {
        if (!file.startsWith(dir)) return;
        const mod = server.moduleGraph.getModuleById(resolved);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("change", reload);
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    }
  };
}

/** Extension esbuild (construction) : les textes affichés par les fichiers de src/ passent par src/lib/jsx.ts. */
export function esbuildTypo(root) {
  const jsx = path.join(root, "src/lib/jsx.ts");
  const src = path.join(root, "src") + path.sep;
  return {
    name: "typographie",
    setup(build) {
      build.onResolve({ filter: /^react\/jsx-runtime$/ }, (a) => (a.importer.startsWith(src) && a.importer !== jsx ? { path: jsx } : null));
    }
  };
}

/** Script qui pose l'index de recherche sur window (JSON.parse : plus rapide à lire qu'un littéral d'objet). */
export function searchScript(entries) {
  return `window.__rcRecherche=JSON.parse(${JSON.stringify(JSON.stringify(entries)).replace(/</g, "\\u003c")});`;
}
