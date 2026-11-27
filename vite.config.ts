import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteContent } from "./scripts/content-plugin.mjs";

// Serveur de développement : npm run dev
// La version publiée (un seul fichier HTML autonome) est produite par npm run build.
export default defineConfig({
  plugins: [react(), viteContent(__dirname)],
  server: { open: true }
});
