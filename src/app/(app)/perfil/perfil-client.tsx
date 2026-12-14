"use client";

import { useRef, useState, useTransition } from "react";
import { Icon, useSnackbar } from "@/components/ui";
import { borrarDatosAction, cambiarClaveAction, fotoAction } from "./actions";

function resize(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const size = 256;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d")!;
      const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("img"));
    img.src = url;
  });
}

export function PhotoControls({ hasPhoto }: { hasPhoto: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  return (
    <div className="row" style={{ gap: 8 }}>
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (f.size > 2 * 1024 * 1024) return snack("La foto debe pesar hasta 2 MB.");
          start(async () => {
            try {
              const r = await fotoAction(await resize(f));
              snack(r.ok ? "Foto actualizada." : (r.message ?? "No se pudo guardar."));
            } catch {
              snack("No pudimos leer esa imagen.");
            }
          });
        }}
      />
      <button className="btn ton" disabled={pending} onClick={() => ref.current?.click()}>
        <Icon name="photo_camera" />
        {hasPhoto ? "Cambiar foto" : "Subir foto"}
      </button>
      {hasPhoto && (
        <button
          className="btn txt"
          disabled={pending}
          onClick={() => start(async () => void (await fotoAction(null)))}
        >
          Quitar
        </button>
      )}
    </div>
  );
}

export function PasswordForm() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  return (
    <form
      className="stack"
      style={{ display: "grid", gap: 12, maxWidth: 360 }}
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await cambiarClaveAction({ actual, nueva });
          snack(r.message ?? (r.ok ? "Listo." : "No se pudo cambiar."));
          if (r.ok) {
            setActual("");
            setNueva("");
          }
        });
      }}
    >
      <label className="tf">
        <input
          type="password"
          aria-label="Contraseña actual"
          placeholder="Contraseña actual"
          autoComplete="current-password"
          value={actual}
          onChange={(e) => setActual(e.target.value)}
        />
      </label>
      <label className="tf">
        <input
          type="password"
          aria-label="Contraseña nueva"
          placeholder="Contraseña nueva (mínimo 10 caracteres)"
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
        />
      </label>
      <button className="btn fl" disabled={pending || !actual || nueva.length < 10}>
        Cambiar contraseña
      </button>
    </form>
  );
}

export function DeleteData({ requested }: { requested: boolean }) {
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  if (requested)
    return <div className="note">Ya pediste borrar tus datos. Fly Kitchen lo va a gestionar.</div>;
  return (
    <button
      className="btn out"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await borrarDatosAction();
          snack("Recibimos tu pedido de borrado de datos.");
        })
      }
    >
      <Icon name="delete" />
      Pedir que borren mis datos
    </button>
  );
}
