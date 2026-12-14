import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/session";
import { pendingRatings } from "@/lib/data/repo";
import { logoutAction, logoutAllAction } from "./actions";
import { TermsGate } from "./terms-gate";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile } = await requireUser();
  const badges =
    profile.role === "user" ? { pendingRatings: await pendingRatings(profile.id) } : {};
  return (
    <AppShell
      role={profile.role}
      user={{ name: profile.fullName, email: profile.email, photoUrl: profile.photoUrl }}
      badges={badges}
      logoutAction={logoutAction}
      logoutAllAction={profile.role === "admin" ? logoutAllAction : undefined}
    >
      <TermsGate needed={!profile.termsAcceptedAt} />
      {children}
      <p className="foot">Modo demostración · datos de ejemplo</p>
    </AppShell>
  );
}
