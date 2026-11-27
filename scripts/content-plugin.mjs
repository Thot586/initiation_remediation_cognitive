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
        return { contents: `export default ${JSON.stringify(r.content)};`, loader: "js", watchFiles: r.files };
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
      return `export default ${JSON.stringify(r.content)};`;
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
