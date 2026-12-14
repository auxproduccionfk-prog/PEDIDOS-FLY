import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

/** Chip de filtro (`aria-pressed`). */
export function Chip({
  pressed,
  count,
  children,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { pressed?: boolean; count?: ReactNode }) {
  return (
    <button type={type} className={cx("chip", className)} aria-pressed={!!pressed} {...rest}>
      {children}
      {count !== undefined && <small>{count}</small>}
    </button>
  );
}

export function ChipRow({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {children}
    </div>
  );
}

export type SegmentedOption = { value: string; label: string; icon?: string };

/** Botones segmentados (ej. Claro / Oscuro / Sistema). */
export function Segmented({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: SegmentedOption[];
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <Icon name={o.icon} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}
