import { RefCard } from "./annotations";
import { usePageInfo } from "./contexts";

/** Références citées dans le chapitre (numérotées dans l'ordre d'apparition), puis lectures complémentaires. */
export function SourcesList() {
  const { id, citeOrder, extraRefs } = usePageInfo();
  return (
    <>
      <h2>Références citées dans ce chapitre</h2>
      <ol className="reflist">
        {citeOrder.map((r) => (
          <li key={r} id={`${id}-ref-${r}`}>
            <RefCard id={r} />
          </li>
        ))}
      </ol>
      {extraRefs.length > 0 && (
        <>
          <h2>Pour aller plus loin</h2>
          <ul className="reflist reflist--plain">
            {extraRefs.map((r) => (
              <li key={r}>
                <RefCard id={r} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
