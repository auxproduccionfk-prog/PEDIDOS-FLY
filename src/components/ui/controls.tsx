import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Interruptor con título y subtítulo (`.sw` de la maqueta). */
export function Switch({
  title,
  hint,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title"> & {
  title: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <label className={cx("sw", className)}>
      <span>
        {title}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" {...rest} />
    </label>
  );
}

export function Checkbox({
  label,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode }) {
  return (
    <label
      className={cx("bm", className)}
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        cursor: "pointer",
        color: "var(--ink)",
      }}
    >
      <input type="checkbox" {...rest} />
      {label}
    </label>
  );
}

export type RadioOption = { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean };

/** Lista de opciones con radio, estilo `label.li` de la maqueta. */
export function RadioList({
  name,
  value,
  onChange,
  options,
  disabled,
  legend,
}: {
  name: string;
  value: string | null;
  onChange?: (v: string) => void;
  options: RadioOption[];
  disabled?: boolean;
  legend: string;
}) {
  return (
    <fieldset className="list" style={{ border: 0, margin: 0, padding: 0 }}>
      <legend className="hide">{legend}</legend>
      {options.map((o) => (
        <label
          className="li"
          key={o.value}
          style={o.disabled || disabled ? { opacity: 0.55 } : undefined}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled || disabled}
            onChange={() => onChange?.(o.value)}
          />
          <span className="tx">
            <div>{o.label}</div>
            {o.hint && <div className="bs">{o.hint}</div>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
