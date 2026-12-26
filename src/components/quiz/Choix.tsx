import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../lib/text";

interface ChoixProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Résultat affiché après correction : correct, missed, wrong */
  res?: string;
  children: ReactNode;
}

/** Réponse à choisir : case ou bouton radio natif, suivi de sa touche à clou de laiton. */
export function Choix({ res, className, children, type = "radio", ...input }: ChoixProps) {
  const id = useId();
  return (
    <span className={cx("choix", className)} data-res={res}>
      <input id={id} type={type} {...input} />
      <label htmlFor={id} className="lx-choix">
        <span className="lx-clou" aria-hidden="true" />
        {children}
      </label>
    </span>
  );
}
