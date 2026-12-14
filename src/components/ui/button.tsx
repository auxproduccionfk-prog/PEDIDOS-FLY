import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

export type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "danger";

const VARIANT: Record<ButtonVariant, string> = {
  filled: "",
  tonal: "ton",
  outlined: "out",
  text: "txt",
  danger: "dan",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: string;
  /** Rectangular y de 56 px, para ir al lado de un campo. */
  field?: boolean;
  full?: boolean;
  children?: ReactNode;
};

/** Botón M3: relleno (negro; naranja en oscuro), tonal, con borde, texto y peligro. */
export function Button({
  variant = "filled",
  icon,
  field,
  full,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx("btn", VARIANT[variant], field && "fx", full && "w", className)}
      {...rest}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string }) {
  return (
    <button type={type} className={cx("ib", className)} aria-label={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

export function Fab({
  icon,
  children,
  label,
  floating,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: string;
  label?: string;
  /** Posición flotante abajo a la derecha (celular). */
  floating?: boolean;
}) {
  return (
    <button
      type={type}
      className={cx("fab", floating && "fabx", className)}
      aria-label={label}
      {...rest}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}
