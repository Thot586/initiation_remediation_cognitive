// JSX du site : chaque texte posé dans la page passe par la typographie française (markdown/typo.mjs).
// La construction met ce module à la place de « react/jsx-runtime » pour les fichiers de src/ (scripts/content-plugin.mjs).
import type { ElementType, Key, ReactElement } from "react";
import { Fragment, jsx as element, jsxs as elements } from "react/jsx-runtime";
import { typo } from "../../markdown/typo.mjs";

type Props = { children?: unknown };

const compose = (c: unknown): unknown => (typeof c === "string" ? typo(c) : Array.isArray(c) ? c.map(compose) : c);
/** Les textes d'un élément de la page sont composés ; les propriétés d'un composant restent telles quelles. */
const composer = (type: ElementType, props: Props): Props =>
  (typeof type === "string" || type === Fragment) && props.children !== undefined ? { ...props, children: compose(props.children) } : props;

export const jsx = (type: ElementType, props: Props, key?: Key): ReactElement => element(type, composer(type, props), key);
export const jsxs = (type: ElementType, props: Props, key?: Key): ReactElement => elements(type, composer(type, props), key);
export { Fragment };
