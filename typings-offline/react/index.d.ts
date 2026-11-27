/* Déclarations minimales de React 19, utilisées uniquement pour vérifier les types hors ligne.
   En environnement normal, @types/react les remplace (voir tsconfig.json). */

export type Key = string | number | bigint;
export interface ReactElement<P = any, T = any> { type: T; props: P; key: string | null }
export type ReactNode =
  | ReactElement
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | Iterable<ReactNode>;
export type PropsWithChildren<P = unknown> = P & { children?: ReactNode };
export type JSXElementConstructor<P> = (props: P) => ReactNode;
export type ComponentType<P = {}> = (props: P) => ReactNode;
export type FC<P = {}> = (props: P) => ReactNode;

export type SetStateAction<S> = S | ((prev: S) => S);
export type Dispatch<A> = (value: A) => void;
export interface RefObject<T> { current: T }
export type RefCallback<T> = (instance: T | null) => void | (() => void);
export type Ref<T> = RefCallback<T> | RefObject<T | null> | null;

export interface ProviderProps<T> { value: T; children?: ReactNode }
export interface Context<T> {
  Provider: (props: ProviderProps<T>) => ReactNode;
  displayName?: string;
}
export function createContext<T>(defaultValue: T): Context<T>;
export function useContext<T>(context: Context<T>): T;

export type DependencyList = readonly unknown[];
export type EffectCallback = () => void | (() => void);
export function useState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
export function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
export function useReducer<S, A>(reducer: (state: S, action: A) => S, initial: S): [S, Dispatch<A>];
export function useEffect(effect: EffectCallback, deps?: DependencyList): void;
export function useLayoutEffect(effect: EffectCallback, deps?: DependencyList): void;
export function useRef<T>(initial: T): RefObject<T>;
export function useRef<T>(initial: T | null): RefObject<T | null>;
export function useRef<T = undefined>(initial?: undefined): RefObject<T | undefined>;
export function useMemo<T>(factory: () => T, deps: DependencyList): T;
export function useCallback<T extends (...args: never[]) => unknown>(callback: T, deps: DependencyList): T;
export function useId(): string;
export function useSyncExternalStore<T>(
  subscribe: (onChange: () => void) => () => void,
  getSnapshot: () => T,
  getServerSnapshot?: () => T
): T;
export function useDeferredValue<T>(value: T): T;
export function useTransition(): [boolean, (callback: () => void) => void];
export function startTransition(callback: () => void): void;
export function memo<P>(component: (props: P) => ReactNode): (props: P) => ReactNode;
export function isValidElement(object: unknown): object is ReactElement;
export function createElement(type: unknown, props?: Record<string, unknown> | null, ...children: ReactNode[]): ReactElement;
export function cloneElement(element: ReactElement, props?: Record<string, unknown> | null, ...children: ReactNode[]): ReactElement;
export const Fragment: (props: { children?: ReactNode }) => ReactNode;
export const StrictMode: (props: { children?: ReactNode }) => ReactNode;
export const Children: {
  toArray(children: ReactNode): ReactNode[];
  count(children: ReactNode): number;
  map<T>(children: ReactNode, fn: (child: ReactNode, index: number) => T): T[];
};

export interface SyntheticEvent<T = Element, E = Event> {
  nativeEvent: E;
  currentTarget: T;
  target: EventTarget;
  bubbles: boolean;
  defaultPrevented: boolean;
  type: string;
  timeStamp: number;
  preventDefault(): void;
  stopPropagation(): void;
  isDefaultPrevented(): boolean;
}
export interface UIEvent<T = Element, E = globalThis.UIEvent> extends SyntheticEvent<T, E> { detail: number }
export interface MouseEvent<T = Element, E = globalThis.MouseEvent> extends UIEvent<T, E> {
  button: number;
  clientX: number;
  clientY: number;
  pageX: number;
  pageY: number;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}
export interface PointerEvent<T = Element> extends MouseEvent<T, globalThis.PointerEvent> {
  pointerId: number;
  pointerType: string;
  isPrimary: boolean;
}
export interface KeyboardEvent<T = Element> extends UIEvent<T, globalThis.KeyboardEvent> {
  key: string;
  code: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  repeat: boolean;
}
export interface FocusEvent<T = Element> extends SyntheticEvent<T, globalThis.FocusEvent> { relatedTarget: EventTarget | null }
export interface ChangeEvent<T = Element> extends SyntheticEvent<T> { target: EventTarget & T }
export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
export interface ToggleEvent<T = Element> extends SyntheticEvent<T> {}

export type CSSProperties = { [property: string]: string | number | undefined };
export interface HTMLAttributes<T> { [attribute: string]: any; ref?: Ref<T> }
export interface ButtonHTMLAttributes<T> extends HTMLAttributes<T> {}
export interface AnchorHTMLAttributes<T> extends HTMLAttributes<T> {}
export interface InputHTMLAttributes<T> extends HTMLAttributes<T> {}
export interface SVGProps<T> extends HTMLAttributes<T> {}

declare const React: {
  createElement: typeof createElement;
  Fragment: typeof Fragment;
};
export default React;
