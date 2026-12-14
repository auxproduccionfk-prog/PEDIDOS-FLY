import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { AppShell } from "@/components/layout/app-shell";
import { Catalogo } from "./catalogo";
import type { ThemeChoice } from "@/components/ui/theme-switcher";

export const metadata = { title: "Componentes" };

/** Catálogo visual de componentes. Solo en local y staging (nunca en producción). */
export default async function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const theme = (await cookies()).get("theme")?.value;
  const initial: ThemeChoice = theme === "light" || theme === "dark" ? theme : "system";
  return (
    <AppShell
      role="user"
      user={{ name: "Nora Vega", email: "nora.vega@ejemplo.com" }}
      badges={{ pendingRatings: 3 }}
    >
      <Catalogo initialTheme={initial} />
    </AppShell>
  );
}
