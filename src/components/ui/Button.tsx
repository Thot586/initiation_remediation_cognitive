import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../../lib/text";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "ghost" | "quiet";
interface Common {
  variant?: Variant;
  small?: boolean;
  icon?: IconName;
  iconAfter?: IconName;
  children?: ReactNode;
  className?: string;
}

export function Button({ variant = "primary", small, icon, iconAfter, children, className, type = "button", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return (
    <button type={type} className={cx("btn", `btn--${variant}`, small && "btn--small", className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </button>
  );
}

export function ButtonLink({ variant = "primary", small, icon, iconAfter, children, className, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cx("btn", `btn--${variant}`, small && "btn--small", className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </a>
  );
}

export function ButtonRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("btnrow", className)}>{children}</div>;
}
