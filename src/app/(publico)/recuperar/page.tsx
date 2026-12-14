import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { RecoverForm } from "./recover-form";

export const metadata = { title: "Recuperar contraseña" };

export default function Page() {
  return (
    <div className="app">
      <div className="lg-form" style={{ height: "100%", overflow: "auto" }}>
        <div style={{ marginBottom: 28 }}>
          <Logo height={64} />
        </div>
        <h1 className="hl">Recuperar contraseña</h1>
        <p className="bm" style={{ margin: "8px 0 20px" }}>
          Escribí tu mail. Si existe una cuenta, te mandamos un enlace para crear una contraseña
          nueva.
        </p>
        <RecoverForm />
        <Link className="btn txt w" style={{ marginTop: 8 }} href="/ingresar">
          Volver a ingresar
        </Link>
      </div>
    </div>
  );
}
