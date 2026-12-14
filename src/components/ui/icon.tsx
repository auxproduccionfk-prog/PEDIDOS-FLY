import { cx } from "@/lib/cx";

/** Material Symbols Rounded (auto-alojada). Decorativo por defecto. */
export function Icon({
  name,
  filled,
  size,
  className,
  label,
}: {
  name: string;
  filled?: boolean;
  size?: number;
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cx("ms", filled && "fill", className)}
      style={size ? { fontSize: size } : undefined}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {name}
    </span>
  );
}
