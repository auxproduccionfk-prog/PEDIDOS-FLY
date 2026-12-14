import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Step = {
  id: string;
  title: ReactNode; // ej. "Lun 14"
  subtitle?: ReactNode; // ej. "Abierto"
  done?: boolean;
  off?: boolean;
};

/** Pasos por día del asistente de pedido (`.steps`). */
export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: Step[];
  current: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="steps" role="group" aria-label="Pasos del pedido">
      {steps.map((s) => (
        <button
          key={s.id}
          type="button"
          className={cx("step", s.done && "done", s.off && "off")}
          aria-current={s.id === current ? "step" : undefined}
          onClick={() => onSelect(s.id)}
        >
          <b>{s.title}</b>
          {s.subtitle}
        </button>
      ))}
    </div>
  );
}
