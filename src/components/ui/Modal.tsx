import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../../lib/text";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  /** Ce que dit « i » : à quoi sert la fenêtre. Sans objet pour une question ou un schéma. */
  dit?: ReactNode;
}

/** Fenêtre fondée sur l'élément natif <dialog> : focus, Échap, fond et geste « retour » du téléphone sont gérés par le
    navigateur. Sa tête (naviguer.css du socle) reste en haut : le titre, « i », puis « Fermer ». */
export function Modal({ open, onClose, title, children, className, dit }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const ditId = useId();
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
        <header className="fenetre-tete">
          <h2 id={titleId} className="modal__title">
            {title}
          </h2>
          {dit && (
            <button type="button" className="lx-touche lx-touche--petite fenetre-info" aria-expanded={false} aria-controls={ditId}>
              <span>Qu’est-ce que c’est ?</span>
            </button>
          )}
          <button type="button" className="lx-touche lx-touche--petite fenetre-fermer" onClick={onClose}>
            Fermer
          </button>
        </header>
        {dit && (
          <p id={ditId} className="fenetre-dit" hidden>
            {dit}
          </p>
        )}
        {open && children}
      </div>
    </dialog>
  );
}
