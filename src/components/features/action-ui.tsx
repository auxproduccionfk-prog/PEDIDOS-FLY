"use client";

import { useTransition, type ReactNode } from "react";
import { useSnackbar } from "@/components/ui";

export type Res = { ok: boolean; message?: string };

/** Botón que ejecuta una server action y avisa el resultado. */
export function ActionButton({
  action,
  children,
  className = "btn txt",
  okText,
  confirmText,
}: {
  action: () => Promise<Res>;
  children: ReactNode;
  className?: string;
  okText?: string;
  confirmText?: string;
}) {
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        start(async () => {
          const r = await action();
          snack(r.message ?? (r.ok ? (okText ?? "Listo.") : "No se pudo."));
        });
      }}
    >
      {children}
    </button>
  );
}

/** Formulario que ejecuta una server action con FormData y avisa el resultado. */
export function ActionForm({
  action,
  children,
  okText,
  className,
  reset,
}: {
  action: (fd: FormData) => Promise<Res>;
  children: ReactNode;
  okText?: string;
  className?: string;
  reset?: boolean;
}) {
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  return (
    <form
      className={className}
      style={{ display: "grid", gap: 12 }}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const r = await action(fd);
          snack(r.message ?? (r.ok ? (okText ?? "Guardado.") : "No se pudo guardar."));
          if (r.ok && reset) form.reset();
        });
      }}
    >
      <fieldset
        disabled={pending}
        style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12 }}
      >
        {children}
      </fieldset>
    </form>
  );
}
