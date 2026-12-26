import { RefCard } from "./annotations";
import { usePageInfo } from "./contexts";

/** Références citées dans le chapitre (numérotées dans l'ordre d'apparition), puis lectures complémentaires. */
export function SourcesList() {
  const { id, citeOrder, extraRefs } = usePageInfo();
  return (
    <>
      <h3>Références citées dans ce chapitre</h3>
      <ol className="reflist">
        {citeOrder.map((r) => (
          <li key={r} id={`${id}-ref-${r}`}>
            <RefCard id={r} />
          </li>
        ))}
      </ol>
      {/* Les liens de 5-sources.md suivent, sous ce même titre. */}
      <h3>Pour aller plus loin</h3>
      {extraRefs.length > 0 && (
        <ul className="reflist">
          {extraRefs.map((r) => (
            <li key={r}>
              <RefCard id={r} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
