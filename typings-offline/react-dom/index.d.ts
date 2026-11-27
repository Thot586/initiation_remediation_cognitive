import type { ReactElement, ReactNode } from "react";

export function createPortal(children: ReactNode, container: Element | DocumentFragment, key?: string | null): ReactElement;
export function flushSync<R>(fn: () => R): R;
