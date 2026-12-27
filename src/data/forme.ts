// Contrôle de forme des données de contenu/donnees/ : utilisé par tools/check, jamais livré au navigateur.
import diceData from "../../contenu/donnees/dice.json";
import erfcsData from "../../contenu/donnees/erfcs.json";
import selfItemsData from "../../contenu/donnees/self-items.json";
import { allQuestions, chapterById, chapters, flashcards, glossary, programs, refs, scenarios } from "./index";

const filled = (v: unknown) => typeof v === "string" && v.trim() !== "";
const texts = (v: unknown, min = 1) => Array.isArray(v) && v.length >= min && v.every(filled);
const index = (v: unknown, n: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n;

export function checkData(): string[] {
  const errors: string[] = [];
  const need = (file: string, id: string, obj: object, keys: string[]) => {
    for (const k of keys) if (!filled((obj as Record<string, unknown>)[k])) errors.push(`donnees/${file} : ${id} : champ « ${k} » manquant`);
  };
  const unique = (file: string, list: { id: string }[]) => {
    const seen = new Set<string>();
    for (const x of list) {
      if (!filled(x.id)) errors.push(`donnees/${file} : identifiant manquant`);
      else if (seen.has(x.id)) errors.push(`donnees/${file} : identifiant en double : ${x.id}`);
      seen.add(x.id);
    }
  };
  const check = (ok: boolean, message: string) => {
    if (!ok) errors.push(`donnees/${message}`);
  };

  unique("chapters.json", chapters);
  for (const c of chapters) need("chapters.json", c.id, c, ["time", "short", "title", "desc"]);
  for (const [id, r] of Object.entries(refs)) need("refs.json", id, r, ["cat", "type", "short", "cite"]);
  for (const [id, g] of Object.entries(glossary)) need("glossary.json", id, g, ["x"]);

  unique("questions", allQuestions);
  for (const q of allQuestions) {
    need("questions", q.id, q, ["set", "ch", "fiche", "q", "explain"]);
    check(!!chapterById[q.ch], `questions : ${q.id} : chapitre inconnu : ${q.ch}`);
    for (const r of q.ref ?? []) check(!!refs[r], `questions : ${q.id} : référence inconnue : ${r}`);
    const ok =
      q.type === "single" ? texts(q.options, 2) && index(q.answer, q.options.length)
      : q.type === "multi" ? texts(q.options, 2) && Array.isArray(q.answer) && q.answer.length > 0 && q.answer.every((a) => index(a, q.options.length))
      : q.type === "tf" ? index(q.answer, 2)
      : q.type === "order" ? texts(q.items, 2)
      : q.type === "match" ? q.pairs.length > 0 && q.pairs.every((p) => p.length === 2 && texts(p))
      : false;
    check(ok, `questions : ${q.id} : réponses mal formées`);
  }

  unique("flashcards.json", flashcards);
  for (const f of flashcards) need("flashcards.json", f.id, f, ["ch", "q", "a"]);

  for (const [id, s] of Object.entries(scenarios)) {
    need("scenarios.json", id, s, ["title", "start", "end"]);
    if (s.scene) need("scenarios.json", `${id}.scene`, s.scene, ["image", "description", "legende"]);
    check(!!s.nodes[s.start], `scenarios.json : ${id} : étape de départ inconnue`);
    for (const [key, node] of Object.entries(s.nodes)) {
      need("scenarios.json", `${id}.${key}`, node, ["text"]);
      for (const c of node.choices ?? []) {
        need("scenarios.json", `${id}.${key}`, c, ["t", "fb"]);
        check(["best", "ok", "bad"].includes(c.q), `scenarios.json : ${id}.${key} : appréciation inconnue : ${c.q}`);
        check(!c.next || !!s.nodes[c.next], `scenarios.json : ${id}.${key} : étape inconnue : ${c.next}`);
      }
    }
  }

  unique("programs.json", programs);
  for (const p of programs) {
    need("programs.json", p.id, p, ["name", "line", "desc"]);
    check(["cible", "format", "support", "public"].every((k) => texts(p.tags[k as keyof typeof p.tags])), `programs.json : ${p.id} : étiquettes mal formées`);
  }

  unique("dice.json", diceData.troubles);
  unique("dice.json", diceData.situations);
  for (const s of diceData.situations) check(s.cells.length === diceData.troubles.length && s.cells.every((c) => c.length === 2 && texts(c)), `dice.json : ${s.id} : une case par difficulté`);

  unique("erfcs.json", erfcsData.domaines);
  unique("erfcs.json", erfcsData.items);
  for (const i of erfcsData.items) {
    need("erfcs.json", i.id, i, ["theme", "said"]);
    check(index(i.dom, erfcsData.domaines.length) && i.ref.length === 3, `erfcs.json : ${i.id} : domaine ou cotation mal formés`);
  }

  unique("self-items.json", selfItemsData);
  for (const i of selfItemsData) need("self-items.json", i.id, i, ["texte"]);
  return errors;
}
