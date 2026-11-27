import { useDeferredValue, useMemo, useState, type ChangeEvent } from "react";
import { glossary, REF_CATEGORIES, refs } from "../../data";
import { normalize } from "../../lib/text";
import { RefCard } from "../content/annotations";
import { Rich } from "../ui/Rich";

/** Glossaire des sigles, filtrable, avec index alphabétique. */
export function GlossaryHost() {
  const [q, setQ] = useState("");
  const query = normalize(useDeferredValue(q).trim());
  const keys = useMemo(() => Object.keys(glossary).sort((a, b) => a.localeCompare(b, "fr")), []);
  const shown = keys.filter((k) => !query || normalize(`${k} ${glossary[k].x} ${glossary[k].d ?? ""}`).includes(query));
  const letters = Array.from(new Set(shown.map((k) => normalize(k)[0].toUpperCase())));
  return (
    <div className="library">
      <div className="field">
        <label htmlFor="gloss-q">Filtrer les {keys.length} sigles</label>
        <input id="gloss-q" type="search" className="input" value={q} onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} placeholder="Par exemple : PSI, emploi, cognition" autoComplete="off" />
      </div>
      <p className="small" role="status">
        {query ? `${shown.length} sigle(s) trouvé(s).` : ""}
      </p>
      {!query && (
        <nav className="alpha" aria-label="Aller à une lettre">
          {letters.map((l) => (
            <button key={l} type="button" className="alpha__l" onClick={() => document.getElementById(`gloss-${l}`)?.scrollIntoView({ block: "start", behavior: "smooth" })}>
              {l}
            </button>
          ))}
        </nav>
      )}
      <dl className="gloss">
        {shown.map((k, i) => {
          const l = normalize(k)[0].toUpperCase();
          const first = i === 0 || normalize(shown[i - 1])[0].toUpperCase() !== l;
          return (
            <div key={k} id={first ? `gloss-${l}` : undefined} className="gloss__item">
              <dt>{k}</dt>
              <dd>
                {glossary[k].x}
                {glossary[k].d && (
                  <span className="gloss__d">
                    <Rich html={glossary[k].d!} />
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/** Bibliographie complète : filtre par thème et recherche plein texte. */
export function BibliographyHost() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const query = normalize(useDeferredValue(q).trim());
  const ids = useMemo(() => Object.keys(refs).sort((a, b) => normalize(refs[a].cite).localeCompare(normalize(refs[b].cite), "fr")), []);
  const shown = ids.filter((id) => (cat === "all" || refs[id].cat === cat) && (!query || normalize(`${refs[id].cite} ${refs[id].type}`).includes(query)));
  return (
    <div className="library">
      <div className="chips" role="group" aria-label="Filtrer par thème">
        {REF_CATEGORIES.map(([k, l]) => (
          <button key={k} type="button" className="chip" aria-pressed={cat === k} onClick={() => setCat(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="bib-q">Rechercher un auteur, un mot du titre ou une année</label>
        <input id="bib-q" type="search" className="input" value={q} onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} autoComplete="off" />
      </div>
      <p className="small" role="status">
        {shown.length} référence(s) affichée(s) sur {ids.length}.
      </p>
      <ol className="reflist">
        {shown.map((id) => (
          <li key={id}>
            <RefCard id={id} />
          </li>
        ))}
      </ol>
    </div>
  );
}
