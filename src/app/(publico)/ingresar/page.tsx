import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { homeFor } from "@/components/layout/nav-config";
import { getSession } from "@/lib/auth/session";
import { demoAccounts } from "@/lib/data/repo";
import { LoginForm } from "./login-form";

export const metadata = { title: "Ingresar" };

export default async function Page() {
  const s = await getSession();
  if (s) redirect(homeFor(s.profile.role));
  const demo = await demoAccounts();
  return (
    <div className="app">
      <div className="login">
        <div className="lg-hero">
          <Logo height={72} forceDark />
          <div style={{ position: "relative", zIndex: 1 }}>
            <h1>Tu vianda de la semana, en un minuto</h1>
            <p
              className="tm"
              style={{ fontWeight: 400, maxWidth: "28em", marginTop: 12, opacity: 0.85 }}
            >
              Ingresá con el mail de tu organización para hacer, seguir y calificar tus pedidos.
            </p>
          </div>
          <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
            <path
              d="M40 160A80 80 0 1 1 168 60"
              fill="none"
              stroke="#f3f3f3"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="170" cy="62" r="11" fill="#ce6e26" />
          </svg>
          <span className="bm" style={{ color: "inherit", opacity: 0.7, position: "relative" }}>
            Fly Kitchen S.A. · Catering
          </span>
        </div>
        <div style={{ overflow: "auto" }}>
          <div className="hide-x" style={{ padding: "24px 24px 0" }}>
            <Logo height={64} />
          </div>
          <LoginForm demo={demo} />
        </div>
      </div>
    </div>
  );
}
