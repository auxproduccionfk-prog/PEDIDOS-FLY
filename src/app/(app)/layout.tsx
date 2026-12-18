import { AppShell } from "@/components/layout/app-shell";
import { headers } from "next/headers";
import { Note } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { pendingRatings } from "@/lib/data/repo";
import { logoutAction, logoutAllAction } from "./actions";
import { TermsGate } from "./terms-gate";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile, real } = await requireUser();
  const path = (await headers()).get("x-pathname") ?? "";
  const ROLE = { user: "Usuario", hr: "RRHH", admin: "Admin" } as const;
  const realGate =
    real &&
    !["/perfil", "/ayuda", "/admin/organizaciones", "/admin/usuarios"].some((r) =>
      path.startsWith(r),
    );
  const badges =
    !real && profile.role === "user" ? { pendingRatings: await pendingRatings(profile.id) } : {};
  return (
    <AppShell
      role={profile.role}
      user={{ name: profile.fullName, email: profile.email, photoUrl: profile.photoUrl }}
      badges={badges}
      logoutAction={logoutAction}
      logoutAllAction={profile.role === "admin" ? logoutAllAction : undefined}
    >
      <TermsGate needed={!profile.termsAcceptedAt} />
      {realGate ? (
        <Note tone="ok" icon="check_circle">
          Ingresaste con tu cuenta real de Supabase como {profile.fullName} ({ROLE[profile.role]}).
          Los pedidos, menús y reportes reales se conectan en el próximo paso; por ahora podés ver
          Perfil y Ayuda. Para ver todas las pantallas de ejemplo, ingresá con una cuenta de
          demostración.
        </Note>
      ) : (
        children
      )}
      <p className="foot">{real ? "Cuenta real" : "Modo demostración · datos de ejemplo"}</p>
    </AppShell>
  );
}
