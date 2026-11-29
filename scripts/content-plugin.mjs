// Module virtuel « virtual:contenu » : le contenu Markdown compilé (markdown/compile.mjs).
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

/** Script qui pose l'index de recherche sur window (JSON.parse : plus rapide à lire qu'un littéral d'objet). */
export function searchScript(entries) {
  return `window.__rcRecherche=JSON.parse(${JSON.stringify(JSON.stringify(entries)).replace(/</g, "\\u003c")});`;
}
