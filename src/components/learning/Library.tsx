import { useDeferredValue, useMemo, useState, type ChangeEvent } from "react";
import { chapterContent } from "../../content";
import { glossary, REF_CATEGORIES, refs } from "../../data";
import { normalize } from "../../lib/text";
import { RefCard } from "../content/annotations";
import { Button } from "../ui/Button";
import { Rich } from "../ui/Rich";

const lettre = (k: string) => normalize(k)[0].toUpperCase();

/** Sigles présents dans les titres, résumés et points clés des chapitres : ceux à connaître d'abord. */
function essentiels(keys: string[]) {
  const texte = Object.values(chapterContent)
    .map(({ plan }) =>
      JSON.stringify([plan.question, plan.accroche, plan.cle, plan.points, plan.groupes.map((g) => [g.titre, g.fiches.map((f) => [f.titre, f.resume])])])
    )
    .join(" ");
  return keys.filter((k) => new RegExp(`(^|[^\\p{L}-])${k}($|[^\\p{L}-])`, "u").test(texte));
}

function Sigle({ k, ancre = false }: { k: string; ancre?: boolean }) {
  const g = glossary[k];
  const id = ancre ? `g-${k}` : undefined;
  return (
    <div className="gloss__item" id={id}>
      <dt id={id && `${id}-sigle`} data-ancre-focus={ancre || undefined} tabIndex={ancre ? -1 : undefined}>{k}</dt>
      <dd>
        {g.x}
        {g.d && (
          <span className="gloss__d">
            <Rich html={g.d} />
          </span>
        )}
      </dd>
    </div>
  );
}

function Filtre({ id, label, value, onChange, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="library__filtre needs-js">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" className="lx-champ" value={value} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" />
    </div>
  );
}

/** Glossaire des sigles : les essentiels, puis tous par lettre. */
export function GlossaryHost() {
  const [q, setQ] = useState("");
  const query = normalize(useDeferredValue(q).trim());
  const keys = useMemo(() => Object.keys(glossary).sort((a, b) => a.localeCompare(b, "fr")), []);
  const premiers = useMemo(() => essentiels(keys), [keys]);
  const shown = keys.filter((k) => !query || normalize(`${k} ${glossary[k].x} ${glossary[k].d ?? ""}`).includes(query));
  const letters = Array.from(new Set(shown.map(lettre)));
  return (
    <div className="library">
      <Filtre id="gloss-q" label={`Chercher parmi les ${keys.length} sigles`} value={q} onChange={setQ} placeholder="Exemple : PSI" />
      <p className="small" role="status">
        {query ? `${shown.length} sigle${shown.length > 1 ? "s" : ""} trouvé${shown.length > 1 ? "s" : ""}.` : ""}
      </p>
      {!query && (
        <>
          <section className="groupe">
            <h2>À connaître d’abord</h2>
            <dl className="gloss">
              {premiers.map((k) => (
                <Sigle key={k} k={k} />
              ))}
            </dl>
          </section>
          <nav className="alpha" aria-label="Aller à une lettre">
            {letters.map((l) => (
              <a key={l} className="lx-touche lx-touche--petite" href={`#gloss-${l}`}>
                {l}
              </a>
            ))}
          </nav>
        </>
      )}
      {letters.map((l) => (
        <section key={l} className="groupe" id={`gloss-${l}`}>
          <h2>{l}</h2>
          <dl className="gloss">
            {shown
              .filter((k) => lettre(k) === l)
              .map((k) => <Sigle key={k} k={k} ancre />)}
          </dl>
        </section>
      ))}
    </div>
  );
}

/** Bibliographie complète, par thème (les textes officiels d'abord), avec recherche. */
export function BibliographyHost() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const query = normalize(useDeferredValue(q).trim());
  const ids = useMemo(() => Object.keys(refs).sort((a, b) => normalize(refs[a].cite).localeCompare(normalize(refs[b].cite), "fr")), []);
  const shown = ids.filter((id) => (cat === "all" || refs[id].cat === cat) && (!query || normalize(`${refs[id].cite} ${refs[id].type}`).includes(query)));
  return (
    <div className="library">
      <Filtre id="bib-q" label="Chercher un auteur, un mot du titre ou une année" value={q} onChange={setQ} />
      <div className="filtres needs-js" role="group" aria-label="Filtrer par thème">
        {REF_CATEGORIES.map(([k, l]) => (
          <Button key={k} variant="ghost" small aria-pressed={cat === k} onClick={() => setCat(k)}>
            {l}
          </Button>
        ))}
      </div>
      <p className="small" role="status">
        {shown.length} référence{shown.length > 1 ? "s" : ""} sur {ids.length}.
      </p>
      {REF_CATEGORIES.filter(([k]) => k !== "all").map(([k, l]) => {
        const liste = shown.filter((id) => refs[id].cat === k);
        return liste.length ? (
          <section key={k} className="groupe">
            <h2>{l}</h2>
            <ul className="reflist">
              {liste.map((id) => (
                <li key={id} id={`ref-${id}`}>
                  <RefCard id={id} />
                </li>
              ))}
            </ul>
          </section>
        ) : null;
      })}
    </div>
  );
}
