import { autoUpdate, computePosition, flip, offset, shift, size } from "@floating-ui/dom";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { quandOnFerme } from "../../../vendor/socle/naviguer.js";

type Open = (anchor: HTMLElement, content: ReactNode) => void;
const PopoverContext = createContext<Open>(() => {});

/** Une seule bulle à la fois (références, sigles), positionnée près de l'élément cliqué. */
export function PopoverProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ anchor: HTMLElement; content: ReactNode } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus: boolean) => {
    if (restoreFocus) state?.anchor.focus({ preventScroll: true });
    setState(null);
  }, [state]);

  const open = useCallback<Open>((anchor, content) => {
    setState((s) => (s && s.anchor === anchor ? null : { anchor, content }));
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!state || !el) return;
    const place = () =>
      computePosition(state.anchor, el, {
        placement: "bottom-start",
        strategy: "fixed",
        middleware: [
          offset(8),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          size({ padding: 8, apply: ({ availableHeight }) => { el.style.maxBlockSize = `${Math.max(0, availableHeight)}px`; } }),
        ],
      }).then(
        ({ x, y }) => {
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
        }
      );
    const stop = autoUpdate(state.anchor, el, place);
    el.focus({ preventScroll: true });
    return stop;
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || state.anchor.contains(t)) return;
      close(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
      if (e.key !== "Tab" || !ref.current) return;
      const actions = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
      const premier = actions[0];
      const dernier = actions.at(-1);
      if (document.activeElement === ref.current || document.activeElement === (e.shiftKey ? premier : dernier)) {
        e.preventDefault();
        (e.shiftKey ? dernier : premier)?.focus();
      }
    };
    const onHash = () => close(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    const arret = quandOnFerme(() => close(true));
    return () => {
      arret();
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [state, close]);

  return (
    <PopoverContext.Provider value={open}>
      {children}
      {state &&
        createPortal(
          <div
            ref={ref}
            className="pop"
            role="dialog"
            aria-label={state.anchor.getAttribute("aria-label") ?? state.anchor.textContent}
            tabIndex={-1}
            onClick={(e) => {
              const a = (e.target as Element).closest("a[href]:not([target])");
              if (a && !e.defaultPrevented && !e.button && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) close(true);
            }}
          >
            <div className="pop__body">{state.content}</div>
            <button type="button" className="lx-touche lx-touche--petite pop__close fenetre-fermer" onClick={() => close(true)}>
              Fermer
            </button>
          </div>,
          document.body
        )}
    </PopoverContext.Provider>
  );
}

export const usePopover = () => useContext(PopoverContext);
