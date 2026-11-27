import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { copyText } from "../../lib/clipboard";
import { Modal } from "./Modal";
import { useToast } from "./Toast";

const CopyContext = createContext<(text: string, done: string) => void>(() => {});

/** Copie avec repli : si le navigateur refuse, le texte s'affiche prêt à être copié à la main. */
export function CopyProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [manual, setManual] = useState<string | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const copy = useCallback(
    (text: string, done: string) => {
      copyText(text).then((ok) => (ok ? toast(done) : setManual(text)));
    },
    [toast]
  );
  useEffect(() => {
    if (manual != null) window.setTimeout(() => ta.current?.select(), 50);
  }, [manual]);
  return (
    <CopyContext.Provider value={copy}>
      {children}
      <Modal open={manual != null} onClose={() => setManual(null)} title="Copier le texte">
        <p className="small">Le navigateur n’autorise pas la copie automatique ici. Le texte est sélectionné : copiez-le avec Ctrl+C (ou Cmd+C).</p>
        <textarea ref={ta} className="copy-ta" readOnly value={manual ?? ""} aria-label="Texte à copier" />
      </Modal>
    </CopyContext.Provider>
  );
}

export const useCopy = () => useContext(CopyContext);
