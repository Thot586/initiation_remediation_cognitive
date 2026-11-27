import type { Key, ReactElement, ReactNode } from "react";

export namespace JSX {
  type ElementType = string | ((props: any) => ReactNode);
  interface Element extends ReactElement<any, any> {}
  interface ElementClass {}
  interface ElementAttributesProperty { props: {} }
  interface ElementChildrenAttribute { children: {} }
  interface IntrinsicAttributes { key?: Key | null }
  interface IntrinsicClassAttributes<T> { ref?: T }
  interface IntrinsicElements { [elementName: string]: any }
}

export function jsx(type: unknown, props: unknown, key?: Key): ReactElement;
export function jsxs(type: unknown, props: unknown, key?: Key): ReactElement;
export function jsxDEV(type: unknown, props: unknown, key?: Key): ReactElement;
export const Fragment: (props: { children?: ReactNode }) => ReactNode;
