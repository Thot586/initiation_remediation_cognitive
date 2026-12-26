import type { ReactNode } from "react";
import { routeHref } from "../lib/router";
import { schemas } from "../illustrations/schemas";

/** Lien vers une autre page du module : [texte](ch3-cours) ou [texte](revisions). */
export function PageLink({ to, children }: { to: string; children?: ReactNode }) {
  return <a href={routeHref(to)}>{children}</a>;
}

/** Schéma SVG appelé par :::figure{#identifiant}. */
export function Illustration({ id }: { id: string }) {
  const Schema = schemas[id];
  if (!Schema) return <p className="md-missing">Schéma introuvable : {id}</p>;
  return <Schema />;
}

/** Légende des couleurs de la frise historique. */
export function FriseLegend() {
  return (
    <p className="legend">
      <span>
        <i style={{ background: "var(--fig-1)", borderColor: "var(--fig-1)" }}></i>France
      </span>
      <span>
        <i style={{ background: "var(--fig-2)", borderColor: "var(--fig-2)" }}></i>International
      </span>
    </p>
  );
}
