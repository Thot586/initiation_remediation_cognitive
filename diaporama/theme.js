// Écrit les couleurs et le nom du thème dans le .pptx produit par pptxgenjs.
// pptxgenjs ne sait écrire que les polices du thème : sans cette étape, les couleurs
// du thème (pres.SchemeColor) seraient celles de la palette Office par défaut.
const fs = require("fs");
const JSZip = require("jszip");

const EMPLACEMENTS = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
const PARTIE = "ppt/theme/theme1.xml";

function echapper(texte) {
  return String(texte).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function appliquerTheme(fichier, theme) {
  for (const cle of EMPLACEMENTS) {
    if (!/^[0-9A-Fa-f]{6}$/.test(theme.colors[cle] || "")) throw new Error(`Couleur de thème invalide pour ${cle} : ${theme.colors[cle]}`);
  }
  const zip = await JSZip.loadAsync(fs.readFileSync(fichier));
  const partie = zip.file(PARTIE);
  if (!partie) throw new Error(`${PARTIE} introuvable dans ${fichier}`);
  const xml = await partie.async("string");
  if (!/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/.test(xml)) throw new Error(`${PARTIE} ne contient pas de palette <a:clrScheme> à remplacer`);

  const nom = echapper(theme.name);
  const palette = `<a:clrScheme name="${nom}">` +
    EMPLACEMENTS.map((cle) => `<a:${cle}><a:srgbClr val="${theme.colors[cle].toUpperCase()}"/></a:${cle}>`).join("") +
    "</a:clrScheme>";
  const nouveau = xml
    .replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => palette)
    .replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, debut) => `${debut}${nom}"`);

  zip.file(PARTIE, nouveau);
  // Nouvelle archive avec les seuls fichiers, dans le même ordre, sans entrées de dossier.
  const propre = new JSZip();
  for (const entree of Object.values(zip.files)) {
    if (entree.dir) continue;
    propre.file(entree.name, await entree.async("uint8array"), { createFolders: false, date: entree.date });
  }
  const sortie = await propre.generateAsync({ type: "nodebuffer", compression: "DEFLATE", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
  fs.writeFileSync(fichier, sortie);
}

module.exports = { appliquerTheme };
