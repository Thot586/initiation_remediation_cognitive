import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../../lib/text";
import { Icon, type IconName } from "./Icon";

/* Boutons en relief du design commun (styles/luxe.css). « primary » : l'action principale, une seule à l'écran. */
type Variant = "primary" | "ghost" | "quiet";
interface Common {
  variant?: Variant;
  small?: boolean;
  icon?: IconName;
  iconAfter?: IconName;
  children?: ReactNode;
  className?: string;
}

const touche = (variant: Variant, small: boolean | undefined, className: string | undefined) =>
  cx("lx-touche", variant === "primary" && "lx-touche--pleine", (small || variant === "quiet") && "lx-touche--petite", className);

export function Button({ variant = "primary", small, icon, iconAfter, children, className, type = "button", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button type={type} className={touche(variant, small, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </button>
  );
}

export function ButtonLink({ variant = "primary", small, icon, iconAfter, children, className, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={touche(variant, small, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </a>
  );
}

export function ButtonRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("btnrow", className)}>{children}</div>;
}
