import { useMemo } from "react";
import type { PageContent } from "../../content";
import { FilterProvider, PageInfoProvider } from "../../components/content/contexts";
import { pageFile } from "../../lib/router";
import { Suite } from "../Suite";

/** Page hors chapitre : positionnement, bilan, évaluation, ressources. */
export function ContentPage({ page }: { page: PageContent }) {
  const info = useMemo(() => ({ id: page.id, citeOrder: page.citeOrder, extraRefs: [], takeaways: [] }), [page]);
  const { Body } = page;
  return (
    <PageInfoProvider value={info}>
      <article className="page" data-page={page.id}>
        <p className="retour">
          <a href={pageFile("accueil")}>Le cours</a>
        </p>
        <div className="prose">
          <FilterProvider>
            <Body />
          </FilterProvider>
        </div>
        <Suite page={page.id} />
      </article>
    </PageInfoProvider>
  );
}
