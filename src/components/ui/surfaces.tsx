import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

export type CardVariant = "default" | "elevated" | "filled" | "primary";
const CARD: Record<CardVariant, string> = {
  default: "",
  elevated: "el",
  filled: "fl",
  primary: "pc",
};

export function Card({
  variant = "default",
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return <div className={cx("card", CARD[variant], className)} {...rest} />;
}

/** Tarjeta grande y tocable del Inicio (`.act`). */
export function ActionCard({
  icon,
  title,
  description,
  badge,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  icon: string;
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  as?: never;
}) {
  return (
    <div className="card act" {...rest}>
      <span className="ic">
        <Icon name={icon} />
      </span>
      <span className="tx" style={{ flex: 1 }}>
        <div className="tm">{title}</div>
        {description && <div className="bm">{description}</div>}
      </span>
      {badge}
    </div>
  );
}

export function Cards({ children, cols3 }: { children: ReactNode; cols3?: boolean }) {
  return <div className={cx("cards", cols3 && "cards3")}>{children}</div>;
}

export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("list", className)}>{children}</div>;
}

export function ListItem({
  leading,
  title,
  subtitle,
  trailing,
  className,
}: {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("li", className)}>
      {leading}
      <div className="tx">
        <div>{title}</div>
        {subtitle && <div className="bs">{subtitle}</div>}
      </div>
      {trailing}
    </div>
  );
}

export type PillTone = "neutral" | "ok" | "warn" | "err" | "pri";
export function Pill({
  tone = "neutral",
  icon,
  children,
}: {
  tone?: PillTone;
  icon?: string;
  children: ReactNode;
}) {
  return (
    <span className={cx("pill", tone !== "neutral" && tone)}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}

export type NoteTone = "info" | "ok" | "warn" | "err";
const NOTE_ICON: Record<NoteTone, string> = {
  info: "info",
  ok: "check_circle",
  warn: "schedule",
  err: "error",
};
/** Aviso con ícono. `info` y `warn` usan el amarillo suave de la maqueta; `ok` verde; `err` rojo. */
export function Note({
  tone = "warn",
  icon,
  children,
  role,
  className,
}: {
  tone?: NoteTone;
  icon?: string;
  children: ReactNode;
  role?: "alert" | "status";
  className?: string;
}) {
  return (
    <div
      className={cx("note", tone === "ok" && "ok", tone === "err" && "err", className)}
      role={role ?? (tone === "err" ? "alert" : undefined)}
    >
      <Icon name={icon ?? NOTE_ICON[tone]} />
      <span>{children}</span>
    </div>
  );
}

export function Kpi({
  value,
  label,
  variant = "filled",
}: {
  value: ReactNode;
  label: ReactNode;
  variant?: CardVariant;
}) {
  return (
    <div className={cx("card kpi", CARD[variant])}>
      <b>{value}</b>
      <span className="bs">{label}</span>
    </div>
  );
}

export function Kpis({ children }: { children: ReactNode }) {
  return <div className="kpis">{children}</div>;
}

/** Barra de progreso (ej. límite de viandas). `value` entre 0 y 100. */
export function Bar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className="bar"
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <i style={{ width: `${v}%` }} />
    </div>
  );
}

export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  const style = {
    width: size,
    height: size,
    borderRadius: size / 2,
    fontSize: Math.round(size * 0.4),
  };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="av" src={src} alt="" style={{ ...style, objectFit: "cover" }} />;
  }
  return (
    <span className="av" style={style} aria-hidden>
      {initials}
    </span>
  );
}
