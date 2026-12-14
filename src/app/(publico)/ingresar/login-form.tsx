"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Checkbox, Icon, Note, PasswordField, TextField } from "@/components/ui";
import { loginAction, type LoginState } from "./actions";

type Account = { email: string; name: string; role: string };

export function LoginForm({ demo }: { demo: Account[] }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form className="lg-form" action={action} noValidate>
      <h2 className="hl" style={{ marginBottom: 20 }}>
        Iniciar sesión
      </h2>
      {state.error && (
        <div style={{ marginBottom: 12 }}>
          <Note tone="err">{state.error}</Note>
        </div>
      )}
      <TextField
        label="Mail"
        name="email"
        type="email"
        autoComplete="username"
        defaultValue={state.email ?? demo[0]?.email}
        key={state.email}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="current-password"
        defaultValue="demo1234"
      />
      {state.captcha && (
        <label className="captcha">
          <input type="checkbox" name="captcha" /> No soy un robot <Icon name="verified_user" />
        </label>
      )}
      <div className="row sb" style={{ margin: "-4px 0 20px" }}>
        <Checkbox label="Recordarme" name="remember" defaultChecked />
        <Link className="btn txt" href="/recuperar">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
      <Button type="submit" full disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
      <p style={{ textAlign: "center", margin: "12px 0 0" }}>
        <a className="btn txt" href="/maqueta/index.html">
          Ver la maqueta y dejar comentarios
        </a>
      </p>
      <div className="card" style={{ marginTop: 24 }}>
        <div className="ll">Modo demostración</div>
        <p className="bs" style={{ margin: "4px 0 8px" }}>
          Los datos son de ejemplo. La contraseña de todas las cuentas es <b>demo1234</b>. Elegí una
          para probar:
        </p>
        <div className="row">
          {demo.map((a) => (
            <button
              key={a.email}
              type="button"
              className="chip"
              onClick={(e) => {
                const f = e.currentTarget.form!;
                (f.elements.namedItem("email") as HTMLInputElement).value = a.email;
              }}
            >
              {a.role === "user" ? "Usuario" : a.role === "hr" ? "RRHH" : "Admin"} · {a.name}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
