// Les textes d'une fiche, adaptables un par un : un paragraphe, un élément de liste, une cellule, un titre.
// Le même parcours de l'arbre compilé sert à lister les textes (tools/adaptations/originaux.mjs) et à les remplacer
// sur le site (src/components/content/Versions.tsx) : même ordre, même texte, même clé.
import { typo } from "./typo.mjs";

/* ------------------------------------------------------------------ clé */
const K = Uint32Array.from(
  ("428a2f98 71374491 b5c0fbcf e9b5dba5 3956c25b 59f111f1 923f82a4 ab1c5ed5 d807aa98 12835b01 243185be 550c7dc3 72be5d74 80deb1fe 9bdc06a7 c19bf174 " +
    "e49b69c1 efbe4786 0fc19dc6 240ca1cc 2de92c6f 4a7484aa 5cb0a9dc 76f988da 983e5152 a831c66d b00327c8 bf597fc7 c6e00bf3 d5a79147 06ca6351 14292967 " +
    "27b70a85 2e1b2138 4d2c6dfc 53380d13 650a7354 766a0abb 81c2c92e 92722c85 a2bfe8a1 a81a664b c24b8b70 c76c51a3 d192e819 d6990624 f40e3585 106aa070 " +
    "19a4c116 1e376c08 2748774c 34b0bcb5 391c0cb3 4ed8aa4a 5b9cca4f 682e6ff3 748f82ee 78a5636f 84c87814 8cc70208 90befffa a4506ceb bef9a3f7 c67178f2")
    .split(" ")
    .map((h) => parseInt(h, 16))
);

/** SHA-256 en hexadécimal, sans attente et sans contexte sécurisé : le même calcul sous Node et dans le navigateur. */
export function sha256(texte) {
  const octets = new TextEncoder().encode(texte);
  const taille = (((octets.length + 8) >> 6) + 1) << 6;
  const bloc = new Uint8Array(taille);
  bloc.set(octets);
  bloc[octets.length] = 0x80;
  const vue = new DataView(bloc.buffer);
  vue.setUint32(taille - 8, Math.floor(octets.length / 0x20000000));
  vue.setUint32(taille - 4, octets.length << 3);
  const h = Uint32Array.from([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let debut = 0; debut < taille; debut += 64) {
    for (let i = 0; i < 16; i++) w[i] = vue.getUint32(debut + 4 * i);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15];
      const b = w[i - 2];
      w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10));
    }
    let [a, b, c, d, e, f, g, k] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (k + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      k = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, k].forEach((v, i) => (h[i] += v));
  }
  return Array.from(h, (v) => v.toString(16).padStart(8, "0")).join("");
}

export const cle = (texte) => sha256(texte).slice(0, 16);

/* ------------------------------------------------------------------ texte visible */
/** Sans les signes invisibles posés par la typographie : le texte tel qu'on le lit et qu'on le tape. */
export const normaliser = (t) =>
  t
    .replace(/\u2060/g, "")
    .replace(/[ \t\r\n\u00a0\u202f]+/g, " ")
    .trim()
    .normalize("NFC");

const BALISES_EN_LIGNE = new Set(["b", "i", "a", "br", "sup", "span"]);
const COMPOSANTS_EN_LIGNE = new Set(["Cite", "Term", "Pill", "PageLink"]);
const enLigne = (n) => typeof n === "string" || ("t" in n ? BALISES_EN_LIGNE.has(n.t) : COMPOSANTS_EN_LIGNE.has(n.k));

/** Texte d'une suite en ligne : « **gras** » gardé, appels de référence retirés, un sigle reste ses lettres. */
function visible(nodes) {
  let out = "";
  for (const n of nodes) {
    if (typeof n === "string") out += n;
    else if (n.t === "br") out += " ";
    else if (n.k === "Cite") continue;
    else if (n.k === "Term" && !n.c) out += n.p.k;
    else if (n.t === "b") out += `**${visible(n.c ?? [])}**`;
    else out += visible(n.c ?? []);
  }
  return out;
}
/* Un gras coupé en 2 par la compilation (dernier mot lié à sa référence) redevient un seul gras. */
const texteDe = (nodes) => normaliser(visible(nodes).replaceAll("****", ""));

/* ------------------------------------------------------------------ parcours */
/** Gardés tels quels : schémas, animations, quiz et exercices ; les cartes d'outils sont des fiches à part. */
const GARDES = new Set(["Figure", "Illustration", "Animation", "QuizBlock", "Activity", "ScenarioBlock", "Widget", "SelfAssessment", "FilterChips", "ToolGrid", "ToolFamily", "ToolCard"]);
/** Propriétés d'un composant qui sont du texte affiché : avant ou après son contenu, dans l'ordre de lecture. */
const AVANT = {
  Accordion: [["title", "titre"], ["sub", "paragraphe"]],
  Callout: [["title", "titre"]],
  CaseCard: [["title", "titre"]],
  Myth: [["claim", "paragraphe"]],
  Reflection: [["title", "titre"], ["prompt", "paragraphe"]],
  Say: [["no", "liste"], ["yes", "liste"]],
  SeeMore: [["label", "titre"]],
  Step: [["title", "titre"]]
};
const APRES = { Reflection: [["answer", "paragraphe"]] };
const SORTES = { li: "liste", dd: "liste", dt: "titre", td: "cellule", th: "cellule", h2: "titre", h3: "titre", h4: "titre", h5: "titre", h6: "titre" };

/**
 * Parcourt les textes dans l'ordre de lecture. « fn(texte, sorte) » rend les nœuds qui remplacent le texte, ou rien.
 * Rend un nouvel arbre de la même forme : React garde les schémas et les exercices en place.
 */
function suite(nodes, sorte, fn) {
  const out = [];
  let run = [];
  const vider = () => {
    if (run.length) out.push(...feuille(run, sorte, fn));
    run = [];
  };
  for (const n of nodes) {
    if (enLigne(n)) run.push(n);
    else {
      vider();
      out.push(noeud(n, sorte, fn));
    }
  }
  vider();
  return out;
}

function feuille(run, sorte, fn) {
  const texte = texteDe(run);
  return (/[\p{L}\p{N}]/u.test(texte) && fn(texte, sorte)) || run;
}

function noeud(n, sorte, fn) {
  if ("t" in n) {
    if (n.t === "table") return table(n, fn);
    return n.c ? { ...n, c: suite(n.c, SORTES[n.t] ?? sorte, fn) } : n;
  }
  if (GARDES.has(n.k)) return n;
  let p = n.p;
  const proprietes = (liste = []) => {
    for (const [nom, s] of liste) {
      const v = p?.[nom];
      if (typeof v === "string") {
        const run = [v];
        const neuf = feuille(run, s, fn);
        if (neuf !== run) p = { ...p, [nom]: { $: neuf } };
      } else if (v?.$) p = { ...p, [nom]: { $: suite(v.$, s, fn) } };
    }
  };
  proprietes(AVANT[n.k]);
  const c = n.c && suite(n.c, n.k === "Step" ? "liste" : sorte, fn);
  proprietes(APRES[n.k]);
  return { ...n, ...(p ? { p } : {}), ...(c ? { c } : {}) };
}

/** Un tableau : sur téléphone, chaque cellule reprend le titre de sa colonne (data-l), adapté lui aussi. */
function table(n, fn) {
  const [thead, tbody] = n.c;
  const noms = [];
  const entete = {
    ...thead,
    c: thead.c.map((tr) => ({
      ...tr,
      c: tr.c.map((th) => {
        const c = suite(th.c ?? [], "cellule", fn);
        // Le titre de colonne ne se recalcule que s'il a changé.
        noms.push(c.length === th.c?.length && c.every((x, i) => x === th.c[i]) ? undefined : typo(texteDe(c).replaceAll("**", "")));
        return { ...th, c };
      })
    }))
  };
  const corps = {
    ...tbody,
    c: tbody.c.map((tr) => ({ ...tr, c: tr.c.map((td, i) => ({ ...td, ...(noms[i] === undefined ? {} : { a: { ...td.a, "data-l": noms[i] } }), c: suite(td.c ?? [], "cellule", fn) })) }))
  };
  return { ...n, c: [entete, corps] };
}

/* ------------------------------------------------------------------ extraction et remplacement */
/** Textes d'une fiche : clé, sorte, titre (le premier morceau en gras s'il ouvre le texte) et texte. */
export function textesDe(corps) {
  const out = [];
  suite(corps, "paragraphe", (texte, sorte) => {
    const gras = /^\*\*(.+?)\*\*/.exec(texte);
    out.push({ cle: cle(texte), sorte, ...(gras ? { titre: gras[1].replace(/\s*:$/, "") } : {}), texte });
  });
  return out;
}

/** Texte reçu : des nœuds de texte, jamais du HTML. Une seule mise en forme : **gras**. */
function versNoeuds(texte) {
  return texte.split(/\r?\n/).flatMap((ligne, i) => [
    ...(i ? [{ t: "br" }] : []),
    ...ligne
      .split(/\*\*(.+?)\*\*/)
      .map((m, j) => (j % 2 ? { t: "b", c: [typo(m)] } : typo(m)))
      .filter((x) => x !== "")
  ]);
}

/**
 * Applique une version aux textes d'une fiche.
 * @param corps arbre compilé de la fiche
 * @param textes clé → texte adapté
 * @param langue code posé sur chaque texte adapté ; le reste garde la langue de la page
 * @returns le nouvel arbre et le nombre de textes adaptés dont l'original n'existe plus
 */
export function adapter(corps, textes, langue) {
  const trouves = new Set();
  const nodes = suite(corps, "paragraphe", (texte) => {
    const k = cle(texte);
    if (!Object.prototype.hasOwnProperty.call(textes, k)) return;
    trouves.add(k);
    return [{ t: "span", a: { lang: langue }, c: versNoeuds(textes[k]) }];
  });
  return { nodes, orphelins: Object.keys(textes).filter((k) => !trouves.has(k)).length };
}
