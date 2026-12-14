"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icon";

export function formatDecimal(n: number, digits = 1): string {
  return n.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

/** Estrellas de solo lectura, con fracciones (4,5 llena media estrella). */
export function Stars({ value, votes }: { value: number; votes?: number }) {
  const v = Math.max(0, Math.min(5, value));
  const txt = formatDecimal(v);
  return (
    <>
      <span className="st5" role="img" aria-label={`${txt} de 5 estrellas`}>
        <span className="off">★★★★★</span>
        <span className="on" style={{ width: `${(v / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      {votes !== undefined && (
        <span className="bs">
          {" "}
          {txt}
          {votes ? ` · ${votes} votos` : ""}
        </span>
      )}
    </>
  );
}

/** Estrellas para calificar (1 a 5). */
export function StarsInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange?: (n: number) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="stars" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
          className={cx(shown >= n && "on")}
          disabled={disabled}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(n)}
        >
          <Icon name="star" filled />
        </button>
      ))}
    </div>
  );
}
