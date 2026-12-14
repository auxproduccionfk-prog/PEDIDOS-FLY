import { addDays, at } from "@/lib/format/dates";

/**
 * Horario límite por tramos (PLAN §4.2). La versión que manda es la de SQL (`order_phase`);
 * esta se usa para mostrar y para el modo demostración. Mismos casos de prueba en ambas.
 */
export type OrderPhase = "not_open" | "open" | "single" | "closed";

export type CutoffRules = {
  cutoffTime: string; // "HH:MM"
  cutoffDay: "previous" | "same";
  lateWindow: { until: string; mode: "surprise" | "option"; option?: number } | null;
};

/** Día en que vence el horario límite para un pedido del día `serviceDate`. */
export function cutoffDate(serviceDate: string, rules: Pick<CutoffRules, "cutoffDay">): string {
  return rules.cutoffDay === "previous" ? addDays(serviceDate, -1) : serviceDate;
}

export function orderPhase(
  rules: CutoffRules,
  serviceDate: string,
  now: Date,
  ordersOpenAt?: Date | null,
): OrderPhase {
  if (ordersOpenAt && now < ordersOpenAt) return "not_open";
  const c = cutoffDate(serviceDate, rules);
  if (now < at(c, rules.cutoffTime)) return "open";
  if (
    rules.lateWindow &&
    rules.lateWindow.until > rules.cutoffTime &&
    now < at(c, rules.lateWindow.until)
  ) {
    return "single";
  }
  return "closed";
}

/** Hasta cuándo se puede pedir ese día (fin del tramo único si hay, si no el horario límite). */
export function lastOrderTime(rules: CutoffRules): string {
  return rules.lateWindow && rules.lateWindow.until > rules.cutoffTime
    ? rules.lateWindow.until
    : rules.cutoffTime;
}
