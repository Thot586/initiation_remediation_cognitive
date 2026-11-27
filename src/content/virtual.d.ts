/** Module produit à la construction par markdown/compile.mjs à partir du dossier contenu/. */
declare module "virtual:contenu" {
  const content: import("./types").CompiledContent;
  export default content;
}
