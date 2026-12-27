// Données écrites à côté du Markdown : plan de chaque chapitre, accueil, outils, liste pour Madagascar. Forme contrôlée ici,
// et rangement des fiches du cours dans les groupes du plan.

/** Fiche du plan qui réunit les familles d'outils (chapitre 4). */
export const OUTILS = "@outils";

const DROITS = ["libre", "a-obtenir", "accordes", "non-disponible"];
const ETATS_MADAGASCAR = ["a-traduire", "a-adapter", "adapte", null];
const OUTIL_KEYS = ["id", "nom", "sigle", "type", "chapitre", "fiche", "lien", "droits", "condition", "etatMadagascar"];

const filled = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => (Array.isArray(v) ? v : []);

/** Signale chaque champ texte absent ou vide. */
function need(obj, keys, where, errors) {
  for (const k of keys) if (!filled(obj?.[k])) errors.push(`${where} : champ « ${k} » manquant`);
}

function needList(obj, key, where, errors) {
  if (!Array.isArray(obj?.[key]) || !obj[key].length) errors.push(`${where} : liste « ${key} » manquante`);
}

/**
 * Plan d'un chapitre : mots de plan.json et corps des fiches tirés du cours.
 * @param raw contenu de plan.json
 * @param fiches Map identifiant → { titreLong, sousTitre?, corps }, dans l'ordre du cours
 */
export function buildPlan(raw, fiches, typo, where, errors) {
  need(raw, ["nom", "question", "accroche", "piece", "cle"], where, errors);
  needList(raw, "points", where, errors);
  needList(raw, "groupes", where, errors);
  list(raw?.points).forEach((p, i) => need(p, ["terme", "texte"], `${where} : point ${i + 1}`, errors));
  const placed = new Set();
  const groupes = list(raw?.groupes).map((g, i) => {
    const w = `${where} : groupe ${i + 1}`;
    need(g, ["titre"], w, errors);
    needList(g, "fiches", w, errors);
    return {
      titre: typo(g.titre || ""),
      fiches: list(g.fiches).map((f) => {
        need(f, f.id === OUTILS ? ["id"] : ["id", "titre", "resume"], `${w}, fiche ${f.id ?? "?"}`, errors);
        if (f.visible !== undefined && typeof f.visible !== "boolean") errors.push(`${w}, fiche ${f.id} : « visible » vaut true ou false`);
        const found = fiches.get(f.id);
        if (!found) errors.push(`${where} : la fiche « ${f.id} » n'existe pas dans le cours`);
        if (placed.has(f.id)) errors.push(`${where} : la fiche « ${f.id} » est placée deux fois`);
        placed.add(f.id);
        const fiche = { id: f.id, titre: typo(f.titre || ""), resume: typo(f.resume || ""), ...(found ?? { titreLong: [], corps: [] }) };
        if (f.visible) fiche.visible = true;
        if (f.scene) {
          need(f.scene, ["image", "description", "legende"], `${w}, scène de la fiche ${f.id}`, errors);
          fiche.scene = { image: f.scene.image || "", description: typo(f.scene.description || ""), legende: typo(f.scene.legende || "") };
        }
        return fiche;
      })
    };
  });
  for (const id of fiches.keys()) if (!placed.has(id)) errors.push(`${where} : la section « ${id} » du cours n'est placée dans aucun groupe`);
  return {
    nom: typo(raw?.nom || ""),
    question: typo(raw?.question || ""),
    accroche: typo(raw?.accroche || ""),
    piece: raw?.piece || "",
    cle: typo(raw?.cle || ""),
    points: list(raw?.points).map((p) => ({ terme: typo(p.terme || ""), texte: typo(p.texte || "") })),
    groupes
  };
}

/** @param existe adresse (page, ou chapitre#ancre) → vrai si la page et l'ancre existent */
export function buildAccueil(raw, chapters, existe, typo, where, errors) {
  need(raw, ["titre", "chapo"], where, errors);
  needList(raw, "sujets", where, errors);
  const sujets = list(raw?.sujets).map((s) => {
    need(s, ["id", "titre"], `${where} : sujet ${s.id ?? "?"}`, errors);
    needList(s, "groupes", `${where} : sujet ${s.id}`, errors);
    const sujet = {
      id: s.id,
      titre: typo(s.titre || ""),
      groupes: list(s.groupes).map((g) => {
        need(g, ["titre"], `${where} : sujet ${s.id}`, errors);
        needList(g, "chapitres", `${where} : groupe ${g.titre}`, errors);
        for (const c of list(g.chapitres)) if (!chapters[c]) errors.push(`${where} : chapitre inconnu : ${c}`);
        return { titre: typo(g.titre || ""), chapitres: list(g.chapitres) };
      })
    };
    if (s.intro) sujet.intro = typo(s.intro);
    return sujet;
  });
  needList(raw?.pratique, "groupes", `${where} : pratique`, errors);
  need(raw?.pratique, ["titre"], `${where} : pratique`, errors);
  need(raw?.madagascar, ["titre", "texte", "lien"], `${where} : madagascar`, errors);
  const pratique = {
    titre: typo(raw?.pratique?.titre || ""),
    groupes: list(raw?.pratique?.groupes).map((g) => {
      need(g, ["titre"], `${where} : pratique`, errors);
      needList(g, "liens", `${where} : pratique, ${g.titre}`, errors);
      return {
        titre: typo(g.titre || ""),
        liens: list(g.liens).map((l) => {
          need(l, ["nom", "texte", "vers"], `${where} : pratique, ${l.nom ?? "?"}`, errors);
          if (filled(l.vers) && !existe(l.vers)) errors.push(`${where} : lien « ${l.nom} » vers une adresse inconnue : ${l.vers}`);
          const lien = { nom: typo(l.nom || ""), texte: typo(l.texte || ""), vers: l.vers };
          if (l.duree) lien.duree = typo(l.duree);
          return lien;
        })
      };
    })
  };
  const { titre = "", texte = "", lien = "" } = raw?.madagascar ?? {};
  return {
    titre: typo(raw?.titre || ""),
    chapo: typo(raw?.chapo || ""),
    sujets,
    pratique,
    madagascar: { titre: typo(titre), texte: typo(texte), lien: typo(lien) }
  };
}

/** État saisi d'une ligne ; « adapte » ne se saisit pas, la page l'affiche quand le portail a une version en ligne. */
const ETATS_SAISIS = ["a-traduire", "a-adapter"];

/**
 * Liste pour Madagascar : lignes à traduire ou à adapter, exemple à 2 versions, droits des outils. Le cours ne l'affiche
 * pas : tools/adaptations/originaux.mjs en tire les lignes pour le portail.
 * @param ficheChapters Map identifiant de fiche → chapitre
 */
export function buildMadagascar(raw, { outils, ficheChapters }, typo, where, errors) {
  need(raw, ["titre", "chapo"], where, errors);
  needList(raw, "groupes", where, errors);
  need(raw?.etats, [...ETATS_SAISIS, "adapte"], `${where} : etats`, errors);
  const parId = new Map(outils.map((o) => [o.id, o]));
  const lignes = new Map();
  const groupes = list(raw?.groupes).map((g) => {
    need(g, ["titre"], `${where} : groupe`, errors);
    needList(g, "lignes", `${where} : groupe ${g.titre}`, errors);
    return {
      titre: typo(g.titre || ""),
      lignes: list(g.lignes).map((l) => {
        const w = `${where} : ligne ${l.id ?? "?"}`;
        need(l, ["id", "nom", "texte", "etat", "droits", "fiche"], w, errors);
        if (lignes.has(l.id)) errors.push(`${w} : identifiant en double`);
        if (!ETATS_SAISIS.includes(l.etat)) errors.push(`${w} : etat « ${l.etat} » (${ETATS_SAISIS.join(", ")})`);
        if (!ficheChapters.has(l.fiche)) errors.push(`${w} : fiche inconnue : ${l.fiche}`);
        for (const id of list(l.outils)) if (!parId.has(id)) errors.push(`${w} : outil inconnu : ${id}`);
        const ligne = {
          id: l.id,
          nom: typo(l.nom || ""),
          texte: typo(l.texte || ""),
          etat: l.etat,
          droits: typo(l.droits || ""),
          chapitre: ficheChapters.get(l.fiche) ?? "",
          fiche: l.fiche,
          outils: list(l.outils).filter((id) => parId.has(id))
        };
        lignes.set(l.id, ligne);
        return ligne;
      })
    };
  });

  const ex = raw?.exemple;
  need(ex, ["titre", "ligne", "note"], `${where} : exemple`, errors);
  need(ex?.origine, ["titre", "texte"], `${where} : exemple, origine`, errors);
  need(ex?.adaptee, ["titre", "attente", "lien"], `${where} : exemple, adaptee`, errors);
  if (ex?.ligne && !lignes.has(ex.ligne)) errors.push(`${where} : exemple : ligne inconnue : ${ex.ligne}`);
  need(raw?.tests, ["titre", "texte"], `${where} : tests`, errors);
  need(raw?.outils, ["titre"], `${where} : outils`, errors);
  for (const d of DROITS) need(raw?.outils?.droits?.[d], ["nom", "sens"], `${where} : droits « ${d} »`, errors);
  for (const t of new Set(outils.map((o) => o.type))) need(raw?.outils?.types, [t], `${where} : types`, errors);

  const textes = (o = {}) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? typo(v) : textes(v)]));
  return {
    titre: typo(raw?.titre || ""),
    chapo: typo(raw?.chapo || ""),
    etats: textes(raw?.etats),
    groupes,
    exemple: { ...textes({ titre: ex?.titre ?? "", note: ex?.note ?? "", origine: ex?.origine, adaptee: ex?.adaptee }), ligne: ex?.ligne ?? "" },
    tests: textes(raw?.tests),
    outils: textes(raw?.outils)
  };
}

export function buildOutils(raw, ficheChapters, typo, where, errors) {
  if (!Array.isArray(raw)) {
    errors.push(`${where} : une liste est attendue`);
    return [];
  }
  const seen = new Set();
  return raw.map((o) => {
    const w = `${where} : outil ${o.id ?? "?"}`;
    need(o, ["id", "nom", "type", "chapitre", "fiche", "droits"], w, errors);
    for (const k of Object.keys(o)) if (!OUTIL_KEYS.includes(k)) errors.push(`${w} : champ « ${k} » non permis (champs publics seulement)`);
    if (seen.has(o.id)) errors.push(`${w} : identifiant en double`);
    seen.add(o.id);
    if (!DROITS.includes(o.droits)) errors.push(`${w} : droits « ${o.droits} » (${DROITS.join(", ")})`);
    if (!ETATS_MADAGASCAR.includes(o.etatMadagascar)) errors.push(`${w} : etatMadagascar « ${o.etatMadagascar} » (a-traduire, a-adapter, adapte ou null)`);
    if (o.droits === "libre" && !filled(o.condition)) errors.push(`${w} : un outil libre dit sa condition d'usage`);
    if (ficheChapters.get(o.fiche) !== o.chapitre) errors.push(`${w} : la fiche « ${o.fiche} » n'existe pas au ${o.chapitre}`);
    const outil = { ...o, nom: typo(o.nom || "") };
    if (o.condition) outil.condition = typo(o.condition);
    return outil;
  });
}
