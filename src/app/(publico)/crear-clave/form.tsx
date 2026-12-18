"use client";

import { createClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";

/** Pantalla a la que llega la persona desde el mail de invitación o de recuperación. */
export function CrearClaveForm({ url, anon }: { url: string; anon: string }) {
  const sb = useMemo(
    () =>
      url && anon
        ? createClient(url, anon, { auth: { persistSession: true, detectSessionInUrl: true } })
        : null,
    [url, anon],
  );
  const [ready, setReady] = useState<boolean | null>(null);
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(
      async () => setReady(sb ? !!(await sb.auth.getSession()).data.session : false),
      800,
    );
    return () => clearTimeout(t);
  }, [sb]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!sb) return;
    if (pass.length < 10) return setMsg("La contraseña debe tener al menos 10 caracteres.");
    if (pass !== pass2) return setMsg("Las contraseñas no coinciden.");
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) return setMsg("No se pudo guardar. El link puede haber vencido: pedí uno nuevo.");
    await sb.auth.signOut();
    setDone(true);
  }

  return (
    <main style={{ maxWidth: 420, margin: "48px auto", padding: 16 }}>
      <h1 className="hl">Creá tu contraseña</h1>
      {ready === false && (
        <p className="bm">
          Este link no es válido o venció. Pedile a Fly Kitchen que te invite de nuevo.
        </p>
      )}
      {done ? (
        <p className="bm">
          ¡Listo! Ya podés <a href="/ingresar">ingresar</a> con tu mail y tu nueva contraseña.
        </p>
      ) : (
        ready && (
          <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
            <label className="tf">
              <input
                type="password"
                aria-label="Contraseña nueva"
                placeholder="Contraseña nueva (mínimo 10 caracteres)"
                autoComplete="new-password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </label>
            <label className="tf">
              <input
                type="password"
                aria-label="Repetir contraseña"
                placeholder="Repetí la contraseña"
                autoComplete="new-password"
                value={pass2}
                onChange={(e) => setPass2(e.target.value)}
              />
            </label>
            {msg && (
              <p className="bm" role="alert">
                {msg}
              </p>
            )}
            <button className="btn fl">Guardar contraseña</button>
          </form>
        )
      )}
    </main>
  );
}
