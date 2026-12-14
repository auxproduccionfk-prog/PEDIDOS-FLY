import { describe, expect, it } from "vitest";
import { at } from "@/lib/format/dates";
import { orderPhase, type CutoffRules } from "@/lib/rules/phase";

const base: CutoffRules = { cutoffTime: "11:00", cutoffDay: "previous", lateWindow: null };
const withLate: CutoffRules = { ...base, lateWindow: { until: "15:00", mode: "surprise" } };

// 2026-12-16 es miércoles
describe("orderPhase", () => {
  it("abierto antes del horario límite (día anterior)", () => {
    expect(orderPhase(base, "2026-12-16", at("2026-12-15", "10:59"))).toBe("open");
  });
  it("cerrado justo en el minuto del corte", () => {
    expect(orderPhase(base, "2026-12-16", at("2026-12-15", "11:00"))).toBe("closed");
  });
  it("abierto con varios días de anticipación", () => {
    expect(orderPhase(base, "2026-12-16", at("2026-12-10", "23:00"))).toBe("open");
  });
  it("cerrado después del corte", () => {
    expect(orderPhase(base, "2026-12-16", at("2026-12-15", "18:00"))).toBe("closed");
    expect(orderPhase(base, "2026-12-16", at("2026-12-16", "08:00"))).toBe("closed");
  });
  it("mismo día: abierto hasta la hora del propio día", () => {
    const same: CutoffRules = { ...base, cutoffDay: "same" };
    expect(orderPhase(same, "2026-12-16", at("2026-12-15", "20:00"))).toBe("open");
    expect(orderPhase(same, "2026-12-16", at("2026-12-16", "10:59"))).toBe("open");
    expect(orderPhase(same, "2026-12-16", at("2026-12-16", "11:00"))).toBe("closed");
  });
  it("tramo único entre el corte y su fin", () => {
    expect(orderPhase(withLate, "2026-12-16", at("2026-12-15", "11:00"))).toBe("single");
    expect(orderPhase(withLate, "2026-12-16", at("2026-12-15", "14:59"))).toBe("single");
  });
  it("cerrado al terminar el tramo único", () => {
    expect(orderPhase(withLate, "2026-12-16", at("2026-12-15", "15:00"))).toBe("closed");
  });
  it("un tramo que termina antes del corte se ignora", () => {
    const bad: CutoffRules = { ...base, lateWindow: { until: "10:00", mode: "surprise" } };
    expect(orderPhase(bad, "2026-12-16", at("2026-12-15", "10:30"))).toBe("open");
    expect(orderPhase(bad, "2026-12-16", at("2026-12-15", "12:00"))).toBe("closed");
  });
  it("domingo con corte el sábado", () => {
    expect(orderPhase(base, "2026-12-20", at("2026-12-19", "10:00"))).toBe("open");
    expect(orderPhase(base, "2026-12-20", at("2026-12-19", "12:00"))).toBe("closed");
  });
  it("lunes con corte el domingo", () => {
    expect(orderPhase(base, "2026-12-21", at("2026-12-20", "10:59"))).toBe("open");
  });
  it("cambio de mes y de año", () => {
    expect(orderPhase(base, "2027-01-01", at("2026-12-31", "10:00"))).toBe("open");
    expect(orderPhase(base, "2027-01-01", at("2026-12-31", "11:00"))).toBe("closed");
  });
  it("semana sin publicar: aún no se puede pedir", () => {
    expect(
      orderPhase(base, "2026-12-16", at("2026-12-10", "10:00"), at("2026-12-12", "09:00")),
    ).toBe("not_open");
    expect(
      orderPhase(base, "2026-12-16", at("2026-12-12", "09:00"), at("2026-12-12", "09:00")),
    ).toBe("open");
  });
});
