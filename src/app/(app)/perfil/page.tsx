import { Avatar, Icon, ThemeSwitcher } from "@/components/ui";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/session";
import { logoutAction, logoutAllAction } from "../actions";
import { DeleteData, PasswordForm, PhotoControls } from "./perfil-client";

export const metadata = { title: "Perfil" };

const ROLE = { user: "Usuario", hr: "RRHH", admin: "Admin Fly Kitchen" } as const;
const DIET = {
  standard: "Estándar",
  vegetarian: "Vegetariana",
  vegan: "Vegana",
  celiac: "Celíaca",
} as Record<string, string>;

export default async function Page() {
  const { profile, organization } = await requireUser();
  const theme = (await cookies()).get("theme")?.value;
  const initial = theme === "light" || theme === "dark" ? theme : "system";
  const rows: [string, string][] = [
    ["Nombre", profile.fullName],
    ["Email", profile.email],
    ["Perfil", ROLE[profile.role]],
    ["Organización", organization?.name ?? "Fly Kitchen"],
    ["Dieta", DIET[profile.diet] ?? String(profile.diet)],
    ["Contraseña", profile.passwordChangedLabel],
  ];
  return (
    <div className="cards">
      <div className="card el">
        <div className="row" style={{ gap: 16, marginBottom: 12 }}>
          <Avatar name={profile.fullName} src={profile.photoUrl ?? undefined} size={64} />
          <div>
            <div className="tm">{profile.fullName}</div>
            <div className="bm">{ROLE[profile.role]}</div>
          </div>
        </div>
        <PhotoControls hasPhoto={!!profile.photoUrl} />
        <dl style={{ margin: "16px 0 0", display: "grid", gap: 8 }}>
          {rows.map(([k, v]) => (
            <div key={k} className="row sb">
              <dt className="bm" style={{ color: "var(--on-sv)" }}>
                {k}
              </dt>
              <dd style={{ margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="bm" style={{ color: "var(--on-sv)", marginBottom: 0 }}>
          Para cambiar tus datos, escribile a Fly Kitchen.
        </p>
      </div>
      <div className="card el">
        <div className="tm" style={{ marginBottom: 8 }}>
          Apariencia
        </div>
        <ThemeSwitcher initial={initial} />
      </div>
      <div className="card el">
        <div className="tm" style={{ marginBottom: 8 }}>
          Cambiar contraseña
        </div>
        <PasswordForm />
      </div>
      <div className="card el">
        <div className="tm" style={{ marginBottom: 8 }}>
          Mis datos
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <a className="btn ton" href="/api/mis-datos" download>
            <Icon name="download" />
            Descargar mis datos
          </a>
          <DeleteData requested={!!profile.deletionRequestedAt} />
        </div>
      </div>
      <div className="card el">
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <form action={logoutAction}>
            <button className="btn out">
              <Icon name="logout" />
              Cerrar sesión
            </button>
          </form>
          {profile.role === "admin" && (
            <form action={logoutAllAction}>
              <button className="btn out">Cerrar sesión en todos los dispositivos</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
