import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { quandOnFerme } from "../../../vendor/socle/naviguer.js";

type Open = (anchor: HTMLElement, content: ReactNode, viaKeyboard?: boolean) => void;
const PopoverContext = createContext<Open>(() => {});

/** Une seule bulle à la fois (références, sigles), positionnée près de l'élément cliqué. */
export function PopoverProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ anchor: HTMLElement; content: ReactNode; kb: boolean } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus: boolean) => {
    setState((s) => {
      if (s && restoreFocus) s.anchor.focus();
      return null;
    });
  }, []);

  const open = useCallback<Open>((anchor, content, viaKeyboard = false) => {
    setState((s) => (s && s.anchor === anchor ? null : { anchor, content, kb: viaKeyboard }));
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!state || !el) return;
    const place = () =>
      computePosition(state.anchor, el, { placement: "bottom-start", middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })] }).then(
        ({ x, y }) => {
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
        }
      );
    const stop = autoUpdate(state.anchor, el, place);
    if (state.kb) el.focus();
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
          <div ref={ref} className="pop" role="dialog" aria-modal="false" tabIndex={-1}>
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
