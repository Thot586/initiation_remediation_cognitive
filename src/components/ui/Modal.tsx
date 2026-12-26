import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../../lib/text";
import { Icon } from "./Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  /** Masque le titre visuellement (il reste annoncé) */
  hideTitle?: boolean;
}

/** Fenêtre modale fondée sur l'élément natif <dialog> (focus, Échap et fond gérés par le navigateur). */
export function Modal({ open, onClose, title, children, className, hideTitle }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // « autofocus » agit avant l'ouverture : l'élément marqué « data-focus » reçoit le focus ici.
      d.querySelector<HTMLElement>("[data-focus]")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={cx("modal", className)}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e: { target: EventTarget }) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal__inner">
        <header className="modal__head">
          <h2 id={titleId} className={cx("modal__title", hideTitle && "visually-hidden")}>
            {title}
          </h2>
          <button type="button" className="lx-touche lx-touche--petite" onClick={onClose} aria-label="Fermer">
            <Icon name="close" />
          </button>
        </header>
        {open && children}
      </div>
    </dialog>
  );
}
