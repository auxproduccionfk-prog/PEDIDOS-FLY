"use client";

import { useId, useState } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { IconButton } from "./button";

type Common = { label: string; help?: string; error?: string; className?: string };

/** Campo outlined M3 con etiqueta que corta el borde. */
export function TextField({
  label,
  help,
  error,
  className,
  id,
  ...rest
}: Common & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const sup = error ?? help;
  return (
    <div className={cx("tf", error && "bad", className)}>
      <input
        id={fid}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={sup ? `${fid}-s` : undefined}
        {...rest}
      />
      <label htmlFor={fid}>{label}</label>
      {sup && (
        <div className="sup" id={`${fid}-s`}>
          {sup}
        </div>
      )}
    </div>
  );
}

/** Campo de contraseña con ojo para mostrar/ocultar. */
export function PasswordField(props: Common & InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const { label, help, error, className, id, ...rest } = props;
  const auto = useId();
  const fid = id ?? auto;
  const sup = error ?? help;
  return (
    <div className={cx("tf", error && "bad", className)}>
      <input
        id={fid}
        type={show ? "text" : "password"}
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={sup ? `${fid}-s` : undefined}
        {...rest}
      />
      <label htmlFor={fid}>{label}</label>
      <IconButton
        className="eye"
        icon={show ? "visibility_off" : "visibility"}
        label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={show}
        onClick={() => setShow((v) => !v)}
      />
      {sup && (
        <div className="sup" id={`${fid}-s`}>
          {sup}
        </div>
      )}
    </div>
  );
}

export function Select({
  label,
  help,
  error,
  className,
  id,
  children,
  ...rest
}: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const sup = error ?? help;
  return (
    <div className={cx("tf", error && "bad", className)}>
      <select id={fid} aria-invalid={error ? true : undefined} {...rest}>
        {children}
      </select>
      <label htmlFor={fid}>{label}</label>
      {sup && <div className="sup">{sup}</div>}
    </div>
  );
}

export function TextArea({
  label,
  help,
  error,
  className,
  id,
  ...rest
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const sup = error ?? help;
  return (
    <div className={cx("tf", error && "bad", className)}>
      <textarea id={fid} placeholder=" " aria-invalid={error ? true : undefined} {...rest} />
      <label htmlFor={fid}>{label}</label>
      {sup && <div className="sup">{sup}</div>}
    </div>
  );
}

/** Fila de campos (y botones del mismo alto) como `.fields` de la maqueta. */
export function Fields({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("fields", className)}>{children}</div>;
}
