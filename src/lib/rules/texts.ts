import { whenLabel } from "@/lib/format/dates";
import { cutoffDate, lastOrderTime, type CutoffRules } from "./phase";

/** Textos de horario límite, iguales a los de la maqueta. */
export const cutoffWhen = (r: CutoffRules, serviceDate: string) =>
  whenLabel(cutoffDate(serviceDate, r), lastOrderTime(r));

export const firstCutoffWhen = (r: CutoffRules, serviceDate: string) =>
  whenLabel(cutoffDate(serviceDate, r), r.cutoffTime);

export const lateLabel = (r: CutoffRules) =>
  !r.lateWindow
    ? ""
    : r.lateWindow.mode === "surprise"
      ? "el menú sorpresa"
      : `la opción ${r.lateWindow.option}`;

const dayWord = (r: CutoffRules) => (r.cutoffDay === "previous" ? "día anterior" : "mismo día");

export function cutoffNote(r: CutoffRules): string {
  if (r.lateWindow && r.lateWindow.until > r.cutoffTime) {
    return `Hasta las ${r.cutoffTime} del ${dayWord(r)} podés elegir cualquier menú. De ${r.cutoffTime} a ${r.lateWindow.until} solo queda ${lateLabel(r)}. Después de las ${r.lateWindow.until} no se puede pedir ni modificar.`;
  }
  return `Cada día se cierra a las ${r.cutoffTime} del ${dayWord(r)}. Después de ese horario no se puede pedir ni modificar.`;
}

export const hasLateWindow = (r: CutoffRules) =>
  !!r.lateWindow && r.lateWindow.until > r.cutoffTime;
