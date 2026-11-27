import type { ReactNode } from "react";

export interface Root {
  render(children: ReactNode): void;
  unmount(): void;
}
export function createRoot(container: Element | DocumentFragment, options?: { identifierPrefix?: string }): Root;
export function hydrateRoot(container: Element | DocumentFragment, initialChildren: ReactNode, options?: { identifierPrefix?: string; onRecoverableError?: (error: unknown) => void }): Root;
