// Essais du format : rangement des fiches et adaptations, sur un faux cours écrit dans un dossier temporaire.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { compileContent, sansRedite } from "../../../markdown/compile.mjs";
import { typo } from "../../../markdown/typo.mjs";

const cours = (texte) => `:::essentiel
- Un point.
:::

::::accordeon[Fausse fiche]{#ch1-essai}
${texte}
::::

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

const adaptation = (etat, empreinte) => `---
langue: fr-MG
auteur: Personne fictive
date: 2027-01-15
etat: ${etat}
empreinte: ${empreinte}
---

Texte adapté de la fausse fiche, pour l’essai.
`;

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

export async function runEssais() {
  const root = await mkdtemp(path.join(os.tmpdir(), "essais-contenu-"));
  const chapter = "chapitres/01-essai";
  const adapt = (id) => `adaptations/madagascar/${id}.md`;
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
    const hash = r.hashes.get("ch1-essai");
    const fiches = () => compileContent(root).content.chapters.ch1.plan.groupes[0].fiches;

    for (const etat of ["brouillon", "a-relire"]) {
      await write(root, adapt("ch1-essai"), adaptation(etat, hash));
      assert.deepEqual(fiches()[0].adaptations, [], `une adaptation « ${etat} » n’est pas publiée`);
    }
    const etat = () => compileContent(root).content.madagascar.groupes[0].lignes[0].etat;
    assert.equal(etat(), "a-adapter");
    await write(root, adapt("ch1-essai"), adaptation("publiee", hash));
    assert.equal(etat(), "adapte", "l’état « adapté » vient de l’adaptation publiée");
    let [a] = fiches()[0].adaptations;
    assert.equal(a.aRevoir, false);
    assert.equal(a.pays, "madagascar");

    await write(root, `${chapter}/2-cours.md`, cours("Texte d’origine changé après l’adaptation."));
    [a] = fiches()[0].adaptations;
    assert.equal(a.aRevoir, true, "le texte d’origine a changé");

    await write(root, adapt("ch1-outil"), adaptation("publiee", r.hashes.get("ch1-outil")));
    const card = fiches()[1].corps.find((n) => n.k === "ToolGrid").c[0];
    assert.equal(card.p.adaptations.length, 1, "une carte d’outil peut être adaptée");

    await write(root, adapt("ch1-inconnue"), adaptation("publiee", hash));
    await write(root, adapt("ch1-essai"), adaptation("finie", hash));
    r = compileContent(root);
    assert.match(r.errors.join("\n"), /aucune fiche « ch1-inconnue »/);
    assert.match(r.errors.join("\n"), /etat « finie »/);
    await rm(path.join(root, "adaptations"), { recursive: true });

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
