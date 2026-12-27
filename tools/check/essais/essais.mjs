// Essais du format : rangement des fiches, textes adaptables et versions en ligne, sur un faux cours écrit dans un
// dossier temporaire.
import { transform } from "esbuild";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ESPACE_PRO } from "../../../markdown/adresses.mjs";
import { compileContent, sansRedite } from "../../../markdown/compile.mjs";
import { adapter, cle, sha256, textesDe } from "../../../markdown/textes.mjs";
import { typo } from "../../../markdown/typo.mjs";
import { originaux } from "../../adaptations/originaux.mjs";

const cours = (texte) => `:::essentiel
- Un point.
:::

::::::accordeon[Fausse fiche]{#ch1-essai}
${texte}
::::::

::::::outils{groupe=tools}
:::outil[Faux outil]{#ch1-outil jeton="rond bleu" besoin="Essayer"}
- **Pour quoi faire ?** Essayer le format.
:::
::::::
`;

const fiche = (id) => ({ id, titre: "Titre", resume: "Résumé." });
const plan = {
  nom: "Essai",
  question: "Que vérifie cet essai ?",
  accroche: "Le format.",
  piece: "essai",
  cle: "Une phrase.",
  points: [{ terme: "Terme", texte: "texte" }],
  groupes: [{ titre: "Groupe", fiches: [fiche("ch1-essai"), { id: "@outils" }] }]
};

const accueil = {
  titre: "T",
  chapo: "C",
  sujets: [{ id: "s", titre: "S", groupes: [{ titre: "G", chapitres: ["ch1"] }] }],
  pratique: { titre: "P", groupes: [{ titre: "G", liens: [{ nom: "L", texte: "t", vers: "ch1#ch1-essai" }] }] },
  madagascar: { titre: "M", texte: "t", lien: "l" }
};
const mot = (nom) => ({ nom, sens: "Sens." });
const madagascar = {
  titre: "M",
  chapo: "C",
  etats: { "a-traduire": "A", "a-adapter": "B", adapte: "C" },
  groupes: [{ titre: "G", lignes: [{ id: "l1", nom: "N", texte: "t", etat: "a-adapter", droits: "d", fiche: "ch1-essai", outils: [] }] }],
  exemple: { titre: "E", ligne: "l1", note: "n", origine: { titre: "O", texte: "t" }, adaptee: { titre: "A", attente: "a", lien: "l" } },
  tests: { titre: "T", texte: "t" },
  outils: { titre: "{n}", droits: { libre: mot("L"), "a-obtenir": mot("O"), accordes: mot("A"), "non-disponible": mot("N") }, types: {} }
};

async function write(root, file, text) {
  await mkdir(path.dirname(path.join(root, file)), { recursive: true });
  await writeFile(path.join(root, file), text);
}

/* ------------------------------------------------------------------ textes adaptables et versions en ligne */
/** Module TypeScript sans import, lu seul. */
async function lireModule(fichier) {
  const { code } = await transform(await readFile(new URL(fichier, import.meta.url), "utf8"), { loader: "ts" });
  return import(`data:text/javascript,${encodeURIComponent(code)}`);
}

function essaiCle() {
  for (const t of ["", "a", "é".repeat(27), "x".repeat(55), "x".repeat(56), "x".repeat(64), "Malagasy : «\u202Ffanofanana » 🌿".repeat(40)])
    assert.equal(sha256(t), createHash("sha256").update(t).digest("hex"), `SHA-256 de ${t.length} signes`);
  assert.equal(cle("abc"), "ba7816bf8f01cfea");
}

const RICHE = `Un :sigle[PSI] **écrit avec la personne**[@x]. Peut-on le relire ?

- **Mémoire** : faire le total de ses courses.
- **Mémoire** : faire le total de ses courses.

| Volet | Qui ? |
| --- | --- |
| Clinique | Psychologue |

:::figure{#schema}
Légende du schéma.
:::

::quiz{#ch1-pre}

::::voir-plus[Voir la suite]
:::etapes
1. **Choisir** : avec la personne.
:::
::::`;

async function essaiTextes(corps) {
  const textes = textesDe(corps);
  assert.deepEqual(
    textes.map((t) => [t.sorte, t.texte]),
    [
      ["paragraphe", "Un PSI **écrit avec la personne**. Peut-on le relire ?"],
      ["liste", "**Mémoire** : faire le total de ses courses."],
      ["liste", "**Mémoire** : faire le total de ses courses."],
      ["cellule", "Volet"],
      ["cellule", "Qui ?"],
      ["cellule", "Clinique"],
      ["cellule", "Psychologue"],
      ["titre", "Voir la suite"],
      ["titre", "Choisir"],
      ["liste", "avec la personne."]
    ],
    "textes dans l’ordre, sans références ni schéma ni quiz"
  );
  assert.equal(textes[1].titre, "Mémoire");
  assert.equal(textes[0].titre, undefined);
  assert.equal(textes[1].cle, textes[2].cle, "2 textes identiques ont la même clé");
  for (const t of textes) assert.equal(t.cle, createHash("sha256").update(t.texte).digest("hex").slice(0, 16));
  assert.deepEqual(adapter(corps, {}, "mg"), { nodes: corps, orphelins: 0 }, "sans texte adapté, le même arbre");

  const version = {
    [textes[1].cle]: "**Fahatsiarovana** : <script>alert(1)</script> [lien](https://exemple.invalid)",
    [textes[4].cle]: "Iza ?",
    [textes[8].cle]: "Misafidy",
    "0000000000000000": "Texte dont l’original n’existe plus."
  };
  const { nodes, orphelins } = adapter(corps, version, "mg");
  assert.equal(orphelins, 1);
  assert.deepEqual(
    textesDe(nodes).map((t) => t.texte),
    textes.map((t) => version[t.cle] ?? t.texte),
    "les textes adaptés remplacent les originaux, les autres restent"
  );
  const json = JSON.stringify(nodes);
  assert.ok(json.includes('{"t":"b","c":["Fahatsiarovana"]}'), "**gras** devient du gras");
  assert.ok(!/"t":"(script|a)"/.test(json), "le texte reçu ne crée ni script ni lien");
  assert.ok(json.includes('"<script>alert(1)</script> [lien]') || json.includes("<script>alert(1)</script>"), "le script reste un texte");
  assert.ok(json.includes('"data-l":"Iza\u202f?"'), "la colonne adaptée nomme ses cellules");
  assert.ok(json.includes('{"t":"span","a":{"lang":"mg"}'), "la langue est posée sur le texte adapté");
  assert.ok(json.includes('"k":"Figure"') && json.includes("Légende du schéma.") && json.includes('"k":"QuizBlock"'), "schéma et quiz restent");
}

async function essaiPublication() {
  const { lirePublication } = await lireModule("../../../src/lib/publication-forme.ts");
  const bonne = { langue: "mg", auteur: "Infirmière", relecteur: "Psychologue", date: "2027-01-15", textes: { "0123456789abcdef": "Teny" } };
  const fichier = (liste) => ({ format: 1, cours: "remediation-cognitive", pays: "madagascar", fiches: { "ch1-essai": liste } });
  const lues = (liste) => lirePublication(fichier(liste))["ch1-essai"];
  assert.deepEqual(lues([bonne]), [bonne]);
  assert.deepEqual(lues([bonne, { ...bonne, langue: "fr-MG" }]).map((v) => v.langue), ["fr-MG", "mg"], "une version par langue, dans l’ordre");
  assert.equal(lues([bonne, { ...bonne, auteur: "Autre" }]).length, 1);
  for (const mauvaise of [
    { ...bonne, langue: "fr" },
    { ...bonne, auteur: "" },
    { ...bonne, relecteur: 3 },
    { ...bonne, date: "2027-02-31" },
    { ...bonne, date: "hier" },
    { ...bonne, textes: ["Teny"] },
    { ...bonne, textes: { court: "Teny" } },
    { ...bonne, textes: { "0123456789abcdef": { html: "<b>" } } },
    { ...bonne, textes: { "0123456789abcdef": "x".repeat(5001) } },
    null
  ])
    assert.equal(lues([mauvaise]), undefined, `forme refusée : ${JSON.stringify(mauvaise)?.slice(0, 80)}`);
  for (const faux of [null, [], "<html>", { ...fichier([bonne]), format: 2 }, { ...fichier([bonne]), cours: "autre" }, { ...fichier([bonne]), pays: "ailleurs" }, { ...fichier([bonne]), fiches: [] }])
    assert.equal(lirePublication(faux), null);
  assert.deepEqual(lirePublication(JSON.parse(JSON.stringify(fichier([bonne])).replace("ch1-essai", "__proto__"))), {});
}

export async function runEssais() {
  const root = await mkdtemp(path.join(os.tmpdir(), "essais-contenu-"));
  const chapter = "chapitres/01-essai";
  essaiCle();
  await essaiPublication();
  try {
    for (const f of ["1-avant.md", "3-exercer.md", "4-verifier.md", "5-sources.md"]) await write(root, `${chapter}/${f}`, "Texte.\n");
    await write(root, `${chapter}/2-cours.md`, cours("Texte d’origine de la fausse fiche."));
    await write(root, `${chapter}/plan.json`, JSON.stringify(plan));
    await write(root, "pages/essai.md", "Texte.\n");
    await write(root, "accueil.json", JSON.stringify(accueil));
    await write(root, "madagascar.json", JSON.stringify(madagascar));
    await write(root, "outils.json", "[]");

    let r = compileContent(root);
    assert.deepEqual(r.errors, []);

    // originaux.json : les fiches et les cartes d'outils, les lignes et leur accord, le même fichier à chaque fois.
    const avecOutils = structuredClone(madagascar);
    avecOutils.groupes[0].lignes.push({ ...avecOutils.groupes[0].lignes[0], id: "l2", outils: ["libre"] }, { ...avecOutils.groupes[0].lignes[0], id: "l3", outils: ["libre", "ferme"] });
    avecOutils.outils.types = { test: "Test" };
    const outil = (id, droits) => ({ id, nom: id, type: "test", chapitre: "ch1", fiche: "ch1-essai", droits, condition: "Aucune.", etatMadagascar: null });
    await write(root, "madagascar.json", JSON.stringify(avecOutils));
    await write(root, "outils.json", JSON.stringify([outil("libre", "libre"), outil("ferme", "a-obtenir")]));
    const sortie = await originaux(root);
    assert.deepEqual(sortie.lignes.map((l) => [l.id, l.groupe, l.accord]), [["l1", "G", false], ["l2", "G", false], ["l3", "G", true]]);
    assert.deepEqual(sortie.fiches.map((f) => [f.id, f.titre, f.chapitre, f.nom_du_chapitre]), [["ch1-essai", "Titre", 1, "Essai"], ["ch1-outil", "Faux outil", 1, "Essai"]]);
    assert.deepEqual(sortie.fiches[1].textes.map((t) => t.texte), ["Pour quoi faire ?", "Essayer le format."]);
    assert.equal(JSON.stringify(await originaux(root)), JSON.stringify(sortie));

    // L'original change : le texte adapté n'a plus d'original, le reste de la fiche suit.
    const corps = () => compileContent(root).content.chapters.ch1.plan.groupes[0].fiches[0].corps;
    const ancienne = { [textesDe(corps())[0].cle]: "Version de l’ancien texte." };
    assert.equal(adapter(corps(), ancienne, "fr-MG").orphelins, 0);
    await write(root, `${chapter}/2-cours.md`, cours("Texte d’origine changé après l’adaptation."));
    assert.deepEqual(adapter(corps(), ancienne, "fr-MG"), { nodes: corps(), orphelins: 1 });

    await write(root, `${chapter}/2-cours.md`, cours(RICHE));
    await essaiTextes(corps());
    await write(root, `${chapter}/2-cours.md`, cours("Texte d’origine de la fausse fiche."));
    await write(root, "outils.json", "[]");

    await write(root, "accueil.json", JSON.stringify(accueil).replace("ch1#ch1-essai", "ch1#cas-absent"));
    await write(root, "madagascar.json", JSON.stringify(madagascar).replace('"ch1-essai","outils":[]', '"ch1-absente","outils":["absent"]'));
    const liens = compileContent(root).errors.join("\n");
    assert.match(liens, /adresse inconnue : ch1#cas-absent/);
    assert.match(liens, /fiche inconnue : ch1-absente/);
    assert.match(liens, /outil inconnu : absent/);

    // Titre long et sous-titre : seuls ceux qui ajoutent quelque chose au titre et au résumé restent.
    const redite = { titre: "La stigmatisation", resume: "Un frein à tous les soins.", titreLong: ["La stigmatisation"], sousTitre: "Un frein à tous les soins" };
    sansRedite(redite);
    assert.deepEqual([redite.titreLong, redite.sousTitre], [[], undefined]);
    const utile = { titre: "L’ERF", resume: "La neurocognition au quotidien.", titreLong: ["L’ERF : répercussions fonctionnelles"], sousTitre: "Pascal Vianin, 2017" };
    sansRedite(utile);
    assert.deepEqual([utile.titreLong.length, utile.sousTitre], [1, "Pascal Vianin, 2017"]);
    const chiffres = { titre: "5 époques", resume: "De l’isolement à la décision partagée : ce que l’on pouvait proposer à chaque époque.", titreLong: ["Ce que l’on peut proposer, époque par époque"], sousTitre: "Cinq époques, de l’isolement à la décision partagée" };
    sansRedite(chiffres);
    assert.deepEqual([chiffres.titreLong, chiffres.sousTitre], [[], undefined]);

    // Typographie : « ? » et « : » ne partent pas seuls à la ligne, l'inversion non plus, l'appel de référence reste lié.
    assert.equal(typo("Combien pèse-t-il : peu ?"), "Combien pèse\u2060-\u2060t\u2060-\u2060il\u202F: peu\u202F?");
    await write(root, "pages/essai.md", "Un mot lié[@x].\n");
    const [, colle, suite] = compileContent(root).content.pages.essai.body[0].c;
    assert.deepEqual([colle.a, colle.c[0], colle.c[1].k, colle.c[2], suite], [{ "data-colle": "" }, "lié", "Cite", ".", undefined]);

    // « espace-professionnel » : l'adresse de la constante, sans nouvelle fenêtre ; « recherche: non » sort la page de la recherche.
    assert.equal(ESPACE_PRO, "https://espace.fenohasina.fr/professionnels/");
    await write(root, "accueil.json", JSON.stringify(accueil));
    await write(root, "madagascar.json", JSON.stringify(madagascar));
    await write(root, "pages/essai.md", "Une phrase assez longue pour que la recherche la garde : [ouvrir](espace-professionnel).\n");
    r = compileContent(root);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.content.pages.essai.body[0].c[1], { t: "a", a: { href: ESPACE_PRO }, c: ["ouvrir"] });
    assert.ok(r.content.search.some((e) => e.page === "essai"));
    await write(root, "pages/essai.md", "---\nrecherche: non\n---\nUne phrase assez longue pour que la recherche la garde : [ouvrir](espace-professionnel).\n");
    assert.ok(!compileContent(root).content.search.some((e) => e.page === "essai"));

    const bad = structuredClone(plan);
    delete bad.cle;
    bad.groupes[0].fiches = [fiche("ch1-absente"), { id: "@outils" }, { id: "@outils" }];
    await write(root, `${chapter}/plan.json`, JSON.stringify(bad));
    const errors = compileContent(root).errors.join("\n");
    assert.match(errors, /champ « cle » manquant/);
    assert.match(errors, /« ch1-absente » n'existe pas/);
    assert.match(errors, /« @outils » est placée deux fois/);
    assert.match(errors, /« ch1-essai » du cours n'est placée dans aucun groupe/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
