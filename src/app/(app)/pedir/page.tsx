import { requireRole } from "@/lib/auth/session";
import { currentMonday, getWeekView, repeatLastWeek } from "@/lib/data/repo";
import { buildAssistantDay } from "@/lib/data/view";
import { dayShort, weekLabel } from "@/lib/format/dates";
import { cutoffNote } from "@/lib/rules/texts";
import { Asistente } from "./asistente";

export const metadata = { title: "Nuevo pedido" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ repetir?: string; dia?: string }>;
}) {
  const { profile, organization } = await requireRole("user", "hr");
  const sp = await searchParams;
  if (!organization) return null;
  const mon = currentMonday();
  const view = await getWeekView(profile.id, mon);
  let days = view.map((v) => buildAssistantDay(organization, profile, v.menu, v.phase, v.order));

  let notice: string | undefined;
  if (sp.repetir) {
    const rep = await repeatLastWeek(profile.id);
    days = days.map((d) => {
      const r = rep.days.find((x) => x.date === d.date);
      if (!r || !r.main) return d;
      const main = r.main.choice === "option" ? `opt:${r.main.position}` : r.main.choice;
      return {
        ...d,
        currentMain: main,
        currentDessert: r.dessertPosition ? String(r.dessertPosition) : "none",
      };
    });
    notice =
      "Cargamos tu pedido de la semana anterior. Revisalo y tocá Finalizar pedido para confirmarlo." +
      (rep.skipped.length
        ? ` Sin pedido por falta de esa opción: ${rep.skipped.map(dayShort).join(", ")}.`
        : "");
  }
  const requested = sp.dia ? days.findIndex((d) => d.date === sp.dia) : -1;
  const firstOpen = requested >= 0 ? requested : days.findIndex((d) => d.phase !== "closed");
  return (
    <Asistente
      days={days}
      weekTitle={weekLabel(mon)}
      userName={profile.fullName}
      userEmail={profile.email}
      hasDessert={organization.hasDessert}
      cutoffNote={cutoffNote(organization)}
      initialStep={firstOpen < 0 ? days.length : firstOpen}
      notice={notice}
    />
  );
}
