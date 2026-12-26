import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/* ---------------------------------------------------------------- page en cours : numérotation des références */
export interface PageInfo {
  /** Chapitre ou page */
  id: string;
  citeOrder: string[];
  extraRefs: string[];
  takeaways: string[];
}
const PageContext = createContext<PageInfo>({ id: "", citeOrder: [], extraRefs: [], takeaways: [] });
export const PageInfoProvider = PageContext.Provider;
export const usePageInfo = () => useContext(PageContext);

/* ---------------------------------------------------------------- niveau des titres des sections repliables */
/** Niveau minimal d'un titre de section repliable : 4 dans une fiche, dont le titre est déjà un h3. */
export const NiveauContext = createContext(2);

/* ---------------------------------------------------------------- filtres (frise, boîte à outils) */
interface Filters {
  values: Record<string, string>;
  set: (group: string, value: string) => void;
}
const FilterContext = createContext<Filters>({ values: {}, set: () => {} });

export function FilterProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const set = useCallback((group: string, value: string) => setValues((v) => ({ ...v, [group]: value })), []);
  const ctx = useMemo(() => ({ values, set }), [values, set]);
  return <FilterContext.Provider value={ctx}>{children}</FilterContext.Provider>;
}

export const useFilters = () => useContext(FilterContext);

/** Vrai si l'élément (étiquettes séparées par des espaces) passe le filtre du groupe. */
export function useFilterMatch(group: string, tags: string) {
  const v = useContext(FilterContext).values[group] ?? "all";
  return v === "all" || tags.split(/\s+/).includes(v);
}
