import "server-only";
import { dayLabel, dayShort, longDate } from "@/lib/format/dates";
import type { OrderPhase } from "@/lib/rules/phase";
import { cutoffWhen, firstCutoffWhen, hasLateWindow, lateLabel } from "@/lib/rules/texts";
import type { MenuDay, Order, Organization, Profile } from "./types";

export type RadioChoice = { value: string; label: string; sub?: string };

/** Un día del asistente de pedido, con todos los textos ya resueltos (se serializa al cliente). */
export type AssistantDay = {
  date: string;
  short: string; // "Lun 14"
  heading: string; // "14 de diciembre"
  holiday: string | null;
  phase: OrderPhase;
  stateLabel: string; // Abierto / Solo 1 menú / Cerrado
  pill: { tone: "ok" | "warn"; text: string } | null;
  closedMessage: string | null;
  singleNotice: { icon: string; html: string } | null;
  lateHint: string | null;
  mains: RadioChoice[];
  desserts: RadioChoice[];
  /** Valores actuales ("none" = no consume). */
  currentMain: string;
  currentDessert: string;
};

export const stateLabel = (p: OrderPhase) =>
  p === "closed"
    ? "Cerrado"
    : p === "single"
      ? "Solo 1 menú"
      : p === "not_open"
        ? "Aún no abre"
        : "Abierto";

export function mainValue(o: Order | null): string {
  if (!o) return "none";
  return o.mainChoice === "option" ? `opt:${o.mainPosition}` : o.mainChoice;
}

export function buildAssistantDay(
  org: Organization,
  user: Profile,
  menu: MenuDay,
  phase: OrderPhase,
  order: Order | null,
): AssistantDay {
  const lw = org.lateWindow;
  const hasLate = hasLateWindow(org);
  const cur = mainValue(order);
  const mains: RadioChoice[] = [{ value: "none", label: "No consume" }];

  if (phase === "single" && lw) {
    if (lw.mode === "surprise") {
      mains.push({
        value: "surprise",
        label: "Menú sorpresa",
        sub: "Uno de los platos que queden del día",
      });
    } else {
      const pos = lw.option ?? 1;
      mains.push({
        value: `opt:${pos}`,
        label: menu.mains[pos - 1] ?? menu.mains[0],
        sub: "Única opción disponible",
      });
    }
    if (order && order.mainChoice === "option" && !mains.some((m) => m.value === cur)) {
      mains.push({
        value: cur,
        label: order.mainName,
        sub: "Tu pedido actual · si lo cambiás, solo queda lo de este horario",
      });
    }
  } else if (phase !== "closed") {
    menu.mains.forEach((name, i) =>
      mains.push({ value: `opt:${i + 1}`, label: name, sub: `Opción ${i + 1}` }),
    );
  }
  if (phase !== "closed" && phase !== "single") {
    if (org.dietPathology && user.diet === "pathology")
      mains.push({
        value: "pathology",
        label: "Dieta adaptada a patología",
        sub: "Opción 6 · autorizada para vos",
      });
    if (org.dietGlutenFree && user.diet === "gluten_free")
      mains.push({
        value: "gluten_free",
        label: "Dieta sin TACC (celíacos)",
        sub: "Opción 7 · autorizada para vos",
      });
  }

  const desserts: RadioChoice[] = org.hasDessert
    ? [
        { value: "none", label: "No consume" },
        ...menu.desserts.map((n, i) => ({
          value: String(i + 1),
          label: n,
          sub: `Opción ${i + 1}`,
        })),
      ]
    : [];

  let pill: AssistantDay["pill"] = null;
  if (phase === "single" && lw) pill = { tone: "warn", text: `Solo 1 menú hasta las ${lw.until}` };
  else if (phase !== "closed")
    pill = {
      tone: "ok",
      text: hasLate
        ? `Todos los menús hasta el ${firstCutoffWhen(org, menu.date)}`
        : `Cierra el ${cutoffWhen(org, menu.date)}`,
    };

  let singleNotice: AssistantDay["singleNotice"] = null;
  if (phase === "single" && lw) {
    singleNotice =
      lw.mode === "surprise"
        ? {
            icon: "redeem",
            html: `Ya pasó el horario para elegir plato. Hasta las ${lw.until} podés pedir el <b>menú sorpresa</b>: te mandamos uno de los platos que queden ese día y lo vas a conocer cuando llegue.`,
          }
        : {
            icon: "hourglass_bottom",
            html: `Ya pasó el horario para elegir entre todos los platos. Hasta las ${lw.until} solo queda esta opción.`,
          };
  }

  return {
    date: menu.date,
    short: dayShort(menu.date),
    heading: `${menu.isHoliday ? "Feriado · " : ""}${dayLabel(menu.date)} de ${longDate(menu.date).split(" de ")[1]}`,
    holiday: menu.isHoliday ? (menu.holidayName ?? "Feriado") : null,
    phase,
    stateLabel: stateLabel(phase),
    pill,
    closedMessage:
      phase === "closed"
        ? `El pedido de este día cerró el ${cutoffWhen(org, menu.date)}. ${order ? `Tu pedido: ${order.mainName}.` : "No pediste para este día."}`
        : null,
    singleNotice,
    lateHint:
      phase === "open" && hasLate && lw
        ? `Después de esa hora y hasta las ${lw.until} solo vas a poder pedir ${lateLabel(org)}.`
        : null,
    mains,
    desserts,
    currentMain: cur,
    currentDessert: order?.dessertPosition ? String(order.dessertPosition) : "none",
  };
}
