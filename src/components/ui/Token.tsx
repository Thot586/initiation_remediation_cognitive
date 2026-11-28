import type { ReactNode } from "react";
import type { Shape, TokenColor, TokenState } from "../../types";
import { cx } from "../../lib/text";

/** Formes des jetons, dans un repère 32 × 32 (comme les cartes d'un test de tri). */
export function shapeElement(shape: Shape): ReactNode {
  switch (shape) {
    case "square":
      return <rect x="5" y="5" width="22" height="22" rx="2.5" />;
    case "triangle":
      return <path d="M16 3.5 L29 27.5 H3 Z" strokeLinejoin="round" />;
    case "diamond":
      return <path d="M16 2.5 L29.5 16 L16 29.5 L2.5 16 Z" strokeLinejoin="round" />;
    case "hexagon":
      return <path d="M9 4 H23 L30 16 L23 28 H9 L2 16 Z" strokeLinejoin="round" />;
    case "star":
      return <path d="M16 2.5l3.9 8.4 9.1 1-6.8 6.2 1.9 9-8.1-4.6-8.1 4.6 1.9-9L3 11.9l9.1-1z" strokeLinejoin="round" />;
    default:
      return <circle cx="16" cy="16" r="12.5" />;
  }
}

/* Trois états, comme un dessin au crayon de couleur qu'on repasse à l'encre :
   à faire = contour pointillé coloré sur un lavis léger ; commencé = lavis plus soutenu ; terminé = aplat. */
export const tokenFill = (color: TokenColor, state: TokenState) =>
  state === "done"
    ? `var(--tk-${color})`
    : state === "half"
      ? `color-mix(in srgb, var(--tk-${color}) 38%, var(--paper))`
      : `color-mix(in srgb, var(--tk-${color}) 13%, var(--paper))`;

export const tokenStroke = (color: TokenColor, state: TokenState) =>
  state === "empty" ? `color-mix(in srgb, var(--tk-${color}) 72%, var(--ink))` : "var(--ink)";

interface TokenProps {
  shape: Shape;
  color: TokenColor | string;
  state?: TokenState;
  /** Nom accessible ; sans nom, le jeton est décoratif */
  label?: string;
  className?: string;
}

export function Token({ shape, color, state = "done", label, className }: TokenProps) {
  const c = color as TokenColor;
  return (
    <span
      className={cx("tk", `tk--${state}`, className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 32 32" focusable="false">
        <g
          style={{ fill: tokenFill(c, state), stroke: tokenStroke(c, state) }}
          strokeWidth="2"
          strokeDasharray={state === "empty" ? "3 3" : undefined}
        >
          {shapeElement(shape)}
        </g>
      </svg>
    </span>
  );
}
