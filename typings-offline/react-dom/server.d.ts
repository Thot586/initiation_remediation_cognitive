import type { ReactNode } from "react";
export function renderToString(node: ReactNode, options?: { identifierPrefix?: string }): string;
export function renderToStaticMarkup(node: ReactNode, options?: { identifierPrefix?: string }): string;
