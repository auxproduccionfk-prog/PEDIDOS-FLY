import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import * as repo from "@/lib/data/repo";
import * as adm from "@/lib/data/repo-admin";
import { addDays } from "@/lib/format/dates";

beforeEach(() => {
  (globalThis as { __demoDb?: unknown }).__demoDb = undefined;
});

const day = (date: string, pos = 1) => ({
  date,
  main: { choice: "option" as const, position: pos },
  dessertPosition: null,
});

describe("reglas de pedidos (modo demostración)", () => {
  it("una persona de licencia no puede pedir", async () => {
    const d = repo.getDb();
    const u = d.profiles.find((p) => p.role === "user" && p.organizationId !== "org-demo")!;
    u.onLeave = true;
    const date = addDays(repo.todayIso(), 6);
    const r = await repo.saveWeekOrders(u.id, u.id, [day(date)]);
    expect(r.ok).toBe(false);
  });

  it("RRHH no da de baja a gente de otra organización", async () => {
    const d = repo.getDb();
    const hr = d.profiles.find((p) => p.role === "hr")!;
    const other = d.profiles.find(
      (p) => p.role === "user" && p.organizationId !== hr.organizationId,
    )!;
    const r = await adm.hrSetEmployee(hr.id, other.id, { active: false });
    expect(r.ok).toBe(false);
    expect(other.active).toBe(true);
  });

  it("RRHH sí da de baja a gente de su organización", async () => {
    const d = repo.getDb();
    const hr = d.profiles.find((p) => p.role === "hr")!;
    const mine = d.profiles.find(
      (p) => p.role === "user" && p.organizationId === hr.organizationId,
    )!;
    expect((await adm.hrSetEmployee(hr.id, mine.id, { active: false })).ok).toBe(true);
  });

  it("un usuario común no puede usar funciones de admin", async () => {
    const d = repo.getDb();
    const u = d.profiles.find((p) => p.role === "user")!;
    expect((await adm.adminCancelOrder(u.id, "x")).ok).toBe(false);
    expect(
      (
        await adm.adminCreateUser(u.id, {
          fullName: "A B",
          email: "a@b.com",
          orgId: "org-demo",
          role: "admin",
        })
      ).ok,
    ).toBe(false);
  });

  it("no se puede dar de baja al último admin", async () => {
    const d = repo.getDb();
    const admins = d.profiles.filter((p) => p.role === "admin");
    admins.slice(1).forEach((a) => (a.active = false));
    const other = admins[0];
    const r = await adm.adminSetUserActive(admins[1].id, other.id, false);
    expect(r.ok).toBe(false);
  });

  it("calificar: una sola vez por pedido", async () => {
    const served = await (async () => {
      const d = repo.getDb();
      for (const p of d.profiles.filter((x) => x.role === "user")) {
        const l = (await repo.getServedOrders(p.id)).find((x) => !x.rating);
        if (l) return { p, o: l.order };
      }
    })();
    expect(served).toBeTruthy();
    expect((await repo.rateOrder(served!.p.id, served!.o.id, 5, "ok")).ok).toBe(true);
    expect((await repo.rateOrder(served!.p.id, served!.o.id, 4, "")).ok).toBe(false);
  });
});

describe("alta de empleados por RRHH", () => {
  it("RRHH agrega un usuario a su propia organización", async () => {
    const d = repo.getDb();
    const hr = d.profiles.find((p) => p.role === "hr")!;
    const r = await adm.hrCreateEmployee(hr.id, {
      fullName: "Nuevo Empleado",
      email: "nuevo@x.com",
    });
    expect(r.ok).toBe(true);
    const n = d.profiles.find((p) => p.email === "nuevo@x.com")!;
    expect(n.organizationId).toBe(hr.organizationId);
    expect(n.role).toBe("user");
  });
  it("un usuario común no puede agregar empleados", async () => {
    const d = repo.getDb();
    const u = d.profiles.find((p) => p.role === "user")!;
    expect((await adm.hrCreateEmployee(u.id, { fullName: "X Y Z", email: "z@x.com" })).ok).toBe(
      false,
    );
  });
});
