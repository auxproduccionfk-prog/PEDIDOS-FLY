/**
 * Capa de datos. Hoy trabaja en memoria (modo demostración); cuando esté Supabase se
 * reemplaza la implementación de estas funciones y las pantallas no cambian.
 * Todas devuelven datos serializables y validan permisos igual que lo harán las RPC de SQL.
 */
import "server-only";
import { addDays, isoDate, mondayOf } from "@/lib/format/dates";
import { orderPhase, type OrderPhase } from "@/lib/rules/phase";
import { buildDemoDb, DEMO_PASSWORD, type DemoDb } from "./demo-data";
import type {
  AppSettings,
  Claim,
  ClaimReason,
  DayError,
  DraftDay,
  MenuDay,
  Order,
  Organization,
  Profile,
  Rating,
  SaveResult,
} from "./types";

const g = globalThis as unknown as { __demoDb?: DemoDb };
function db(): DemoDb {
  g.__demoDb ??= buildDemoDb();
  return g.__demoDb;
}

export const getDb = db;
export const now = () => new Date();
export const todayIso = () => isoDate(now());
export const currentMonday = () => mondayOf(todayIso());

/* ---------- Sesión y perfiles ---------- */

export async function checkLogin(email: string, password: string): Promise<Profile | null> {
  const p = db().profiles.find(
    (x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.active,
  );
  if (!p || password !== DEMO_PASSWORD) return null;
  return p;
}

export async function getProfile(id: string): Promise<Profile | null> {
  return db().profiles.find((p) => p.id === id && p.active) ?? null;
}

export async function getOrganization(id: string | null): Promise<Organization | null> {
  return id ? (db().orgs.find((o) => o.id === id) ?? null) : null;
}

export async function getSettings(): Promise<AppSettings> {
  return db().settings;
}

export async function acceptTerms(userId: string): Promise<void> {
  const p = db().profiles.find((x) => x.id === userId);
  if (p) p.termsAcceptedAt = todayIso();
}

export async function setPhoto(userId: string, url: string | null): Promise<void> {
  const p = db().profiles.find((x) => x.id === userId);
  if (p) p.photoUrl = url;
}

export async function requestDataDeletion(userId: string): Promise<void> {
  const p = db().profiles.find((x) => x.id === userId);
  if (p) p.deletionRequestedAt = now().toISOString();
}

/** Primeros 3 nombres de usuarios de ejemplo para el atajo de la pantalla de ingreso. */
export async function demoAccounts() {
  const d = db();
  const pick = (id: string) => d.profiles.find((p) => p.id === id)!;
  return [pick("u-1"), pick("u-2"), pick("admin-1")].map((p) => ({
    email: p.email,
    name: p.fullName,
    role: p.role,
  }));
}

/* ---------- Menús y fases ---------- */

export type DayView = {
  date: string;
  menu: MenuDay;
  phase: OrderPhase;
  order: Order | null; // pedido vigente del usuario ese día
};

export async function getWeekView(userId: string, weekStart: string): Promise<DayView[]> {
  const d = db();
  const p = d.profiles.find((x) => x.id === userId);
  if (!p?.organizationId) return [];
  const org = d.orgs.find((o) => o.id === p.organizationId)!;
  const menus = d.menus.get(org.id)!;
  const out: DayView[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    const menu = menus.get(date);
    if (!menu || !menu.hasService) continue;
    out.push({
      date,
      menu,
      phase: orderPhase(org, date, now()),
      order:
        d.orders.find((o) => o.userId === userId && o.serviceDate === date && !o.cancelledAt) ??
        null,
    });
  }
  return out;
}

export async function getUserOrders(userId: string, from: string, to: string): Promise<Order[]> {
  return db()
    .orders.filter(
      (o) => o.userId === userId && o.serviceDate >= from && o.serviceDate <= to && !o.cancelledAt,
    )
    .sort((a, b) => a.serviceDate.localeCompare(b.serviceDate));
}

export type WeekSummary = { weekStart: string; count: number };
export async function getPastWeeks(userId: string, n = 3): Promise<WeekSummary[]> {
  const mon = currentMonday();
  const res: WeekSummary[] = [];
  for (let w = 1; w <= n; w++) {
    const weekStart = addDays(mon, -7 * w);
    const orders = await getUserOrders(userId, weekStart, addDays(weekStart, 6));
    res.push({ weekStart, count: orders.length });
  }
  return res;
}

/* ---------- Pedidos ---------- */

function mainNameFor(choice: DraftDay["main"], menu: MenuDay): string | null {
  if (!choice) return null;
  if (choice.choice === "pathology") return "Dieta adaptada a patología";
  if (choice.choice === "gluten_free") return "Dieta sin TACC (celíacos)";
  if (choice.choice === "surprise") return "Menú sorpresa";
  return menu.mains[(choice.position ?? 0) - 1] ?? null;
}

/**
 * Guarda los días del borrador (equivale a la RPC `save_week_orders`).
 * `actor` es quien hace la acción (el propio usuario, su RRHH o un admin).
 */
export async function saveWeekOrders(
  actorId: string,
  userId: string,
  days: DraftDay[],
): Promise<SaveResult> {
  const d = db();
  const actor = d.profiles.find((x) => x.id === actorId && x.active);
  const user = d.profiles.find((x) => x.id === userId && x.active);
  if (!actor || !user || !user.organizationId)
    return { ok: false, errors: [{ date: "", message: "No encontramos tu usuario." }] };
  const allowed =
    actor.id === user.id ||
    actor.role === "admin" ||
    (actor.role === "hr" && actor.organizationId === user.organizationId);
  if (!allowed)
    return {
      ok: false,
      errors: [{ date: "", message: "No tenés permiso para pedir por esta persona." }],
    };
  const org = d.orgs.find((o) => o.id === user.organizationId)!;
  if (!org.active)
    return { ok: false, errors: [{ date: "", message: "Tu organización está inactiva." }] };
  if (user.onLeave)
    return {
      ok: false,
      errors: [{ date: "", message: "Estás de licencia: no podés hacer pedidos." }],
    };

  const errors: DayError[] = [];
  type Change = {
    date: string;
    draft: DraftDay;
    menu: MenuDay;
    existing: Order | undefined;
    phase: OrderPhase;
  };
  const changes: Change[] = [];
  for (const dd of days) {
    const menu = d.menus.get(org.id)?.get(dd.date);
    const existing = d.orders.find(
      (o) => o.userId === user.id && o.serviceDate === dd.date && !o.cancelledAt,
    );
    if (!menu || !menu.hasService) {
      errors.push({ date: dd.date, message: "Ese día no hay servicio." });
      continue;
    }
    const phase = orderPhase(org, dd.date, now());
    const isAdmin = actor.role === "admin";
    const same =
      (existing?.mainChoice ?? null) === (dd.main?.choice ?? null) &&
      (existing?.mainPosition ?? null) === (dd.main?.position ?? null) &&
      (existing?.dessertPosition ?? null) === (dd.main ? dd.dessertPosition : null);
    if (same && (existing || !dd.main)) continue; // sin cambios
    if (phase === "closed" && !isAdmin) {
      errors.push({ date: dd.date, message: "El pedido de este día ya cerró." });
      continue;
    }
    if (phase === "not_open" && !isAdmin) {
      errors.push({ date: dd.date, message: "Todavía no se abrieron los pedidos de este día." });
      continue;
    }
    if (dd.main) {
      const c = dd.main.choice;
      if (c === "option") {
        const pos = dd.main.position ?? 0;
        if (!menu.mains[pos - 1]) {
          errors.push({ date: dd.date, message: `La opción ${pos} no existe ese día.` });
          continue;
        }
        if (phase === "single" && !isAdmin) {
          const lw = org.lateWindow!;
          if (lw.mode !== "option" || lw.option !== pos) {
            errors.push({
              date: dd.date,
              message: "Pasado el horario límite solo se puede pedir el menú del tramo.",
            });
            continue;
          }
        }
      } else if (c === "pathology") {
        if (!org.dietPathology || user.diet !== "pathology") {
          errors.push({
            date: dd.date,
            message: "No tenés autorizada la dieta adaptada a patología.",
          });
          continue;
        }
      } else if (c === "gluten_free") {
        if (!org.dietGlutenFree || user.diet !== "gluten_free") {
          errors.push({ date: dd.date, message: "No tenés autorizada la dieta sin TACC." });
          continue;
        }
      } else if (c === "surprise") {
        if (phase !== "single" || org.lateWindow?.mode !== "surprise") {
          errors.push({
            date: dd.date,
            message: "El menú sorpresa solo está disponible en el tramo de un solo menú.",
          });
          continue;
        }
      }
      if (dd.dessertPosition !== null) {
        if (!org.hasDessert || !menu.desserts[dd.dessertPosition - 1]) {
          errors.push({ date: dd.date, message: "Ese postre no está disponible." });
          continue;
        }
      }
    }
    changes.push({ date: dd.date, draft: dd, menu, existing, phase });
  }

  // Límite semanal de la organización (los admins pueden superarlo)
  if (org.weeklyLimit && actor.role !== "admin") {
    for (const ch of changes) {
      if (ch.existing || !ch.draft.main) continue;
      const wk = mondayOf(ch.date);
      const used = d.orders.filter(
        (o) => o.organizationId === org.id && !o.cancelledAt && mondayOf(o.serviceDate) === wk,
      ).length;
      const adding = changes.filter(
        (c) => !c.existing && c.draft.main && mondayOf(c.date) === wk,
      ).length;
      if (used + adding > org.weeklyLimit) {
        errors.push({
          date: ch.date,
          message: "Tu organización llegó al límite de viandas de esta semana. Consultá con RRHH.",
        });
      }
    }
  }
  if (errors.length) return { ok: false, errors };

  const stamp = now().toISOString();
  let saved = 0;
  for (const ch of changes) {
    const name = mainNameFor(ch.draft.main, ch.menu);
    if (ch.existing && !ch.draft.main) {
      ch.existing.cancelledAt = stamp;
      ch.existing.events.push({ event: "cancelled", at: stamp, actorName: actor.fullName });
      saved++;
    } else if (ch.draft.main && name) {
      const dp = ch.draft.dessertPosition;
      const fields = {
        mainChoice: ch.draft.main.choice,
        mainPosition: ch.draft.main.choice === "option" ? (ch.draft.main.position ?? null) : null,
        mainName: name,
        dessertPosition: dp,
        dessertName: dp ? (ch.menu.desserts[dp - 1] ?? null) : null,
      };
      if (ch.existing) {
        Object.assign(ch.existing, fields);
        ch.existing.events.push({
          event: "modified",
          at: stamp,
          actorName: actor.fullName,
          detail: `Cambió a ${name}`,
        });
      } else {
        d.orders.push({
          id: `o-${d.seq++}`,
          organizationId: org.id,
          userId: user.id,
          serviceDate: ch.date,
          cancelledAt: null,
          ...fields,
          events: [{ event: "created", at: stamp, actorName: actor.fullName, detail: "Pedido" }],
        });
      }
      saved++;
    }
  }
  return { ok: true, saved };
}

/** Cancela un pedido propio (o de la org si es RRHH, o cualquiera si es admin) respetando el horario límite. */
export async function cancelOrder(
  actorId: string,
  orderId: string,
): Promise<{ ok: boolean; message?: string }> {
  const d = db();
  const actor = d.profiles.find((p) => p.id === actorId && p.active);
  const o = d.orders.find((x) => x.id === orderId && !x.cancelledAt);
  if (!actor || !o) return { ok: false, message: "No encontramos el pedido." };
  const allowed =
    o.userId === actor.id ||
    actor.role === "admin" ||
    (actor.role === "hr" && actor.organizationId === o.organizationId);
  if (!allowed) return { ok: false, message: "No tenés permiso para cancelar este pedido." };
  const org = d.orgs.find((x) => x.id === o.organizationId)!;
  if (actor.role !== "admin" && orderPhase(org, o.serviceDate, now()) === "closed") {
    return { ok: false, message: "El pedido de este día ya cerró." };
  }
  const stamp = now().toISOString();
  o.cancelledAt = stamp;
  o.events.push({ event: "cancelled", at: stamp, actorName: actor.fullName });
  return { ok: true };
}

/* ---------- Seguimiento ---------- */

export type TrackingStatus = "ordered" | "modified" | "in_production";
export function orderStatus(o: Order): TrackingStatus {
  const org = db().orgs.find((x) => x.id === o.organizationId)!;
  if (orderPhase(org, o.serviceDate, now()) === "closed") return "in_production";
  return o.events.some((e) => e.event === "modified") ? "modified" : "ordered";
}

export function isServed(o: Order): boolean {
  return !o.cancelledAt && o.serviceDate <= todayIso();
}

export function orderCutoffInfo(o: Order) {
  const org = db().orgs.find((x) => x.id === o.organizationId)!;
  return { org, phase: orderPhase(org, o.serviceDate, now()) };
}

/* ---------- Calificaciones y reclamos ---------- */

export async function getServedOrders(
  userId: string,
): Promise<Array<{ order: Order; rating: Rating | null }>> {
  const d = db();
  const since = addDays(currentMonday(), -14);
  return d.orders
    .filter((o) => o.userId === userId && isServed(o) && o.serviceDate >= since)
    .sort((a, b) => b.serviceDate.localeCompare(a.serviceDate))
    .map((o) => ({ order: o, rating: d.ratings.find((r) => r.orderId === o.id) ?? null }));
}

export async function pendingRatings(userId: string): Promise<number> {
  return (await getServedOrders(userId)).filter((x) => !x.rating).length;
}

export async function rateOrder(
  userId: string,
  orderId: string,
  stars: number,
  comment: string,
): Promise<{ ok: boolean; message?: string }> {
  const d = db();
  const o = d.orders.find((x) => x.id === orderId && x.userId === userId);
  if (!o || !isServed(o)) return { ok: false, message: "Todavía no podés calificar este pedido." };
  if (d.ratings.some((r) => r.orderId === orderId))
    return { ok: false, message: "Ya calificaste este pedido." };
  if (!Number.isInteger(stars) || stars < 1 || stars > 5)
    return { ok: false, message: "Elegí de 1 a 5 estrellas." };
  d.ratings.push({
    orderId,
    userId,
    stars,
    comment: comment.trim().slice(0, 500) || null,
    at: now().toISOString(),
  });
  return { ok: true };
}

export async function getClaimsFor(userId: string): Promise<Claim[]> {
  return db().claims.filter((c) => c.userId === userId);
}

export async function createClaim(
  userId: string,
  orderId: string,
  reason: ClaimReason,
  description: string,
): Promise<{ ok: boolean; message?: string }> {
  const d = db();
  const o = d.orders.find((x) => x.id === orderId && x.userId === userId);
  if (!o || !isServed(o))
    return { ok: false, message: "Solo podés reportar un pedido que ya se sirvió." };
  if (d.claims.some((c) => c.orderId === orderId))
    return { ok: false, message: "Ya reportaste un problema con este pedido." };
  d.claims.push({
    id: `c-${d.claims.length + 1}`,
    orderId,
    userId,
    organizationId: o.organizationId,
    reason,
    description: description.trim().slice(0, 1000),
    status: "open",
    response: null,
    createdAt: now().toISOString(),
  });
  return { ok: true };
}

/* ---------- Repetir semana anterior ---------- */

/**
 * Arma el borrador copiando por número de opción los pedidos de la semana anterior a los días
 * de esta semana que siguen abiertos. Si la opción no existe ese día, lo deja sin pedido y lo avisa.
 */
export async function repeatLastWeek(
  userId: string,
): Promise<{ days: DraftDay[]; skipped: string[] }> {
  const mon = currentMonday();
  const prev = await getUserOrders(userId, addDays(mon, -7), addDays(mon, -1));
  const view = await getWeekView(userId, mon);
  const days: DraftDay[] = [];
  const skipped: string[] = [];
  for (const v of view) {
    if (v.phase === "closed" || v.phase === "not_open") continue;
    const old = prev.find((o) => addDays(o.serviceDate, 7) === v.date);
    if (!old) continue;
    if (old.mainChoice === "option") {
      const pos = old.mainPosition ?? 0;
      if (!v.menu.mains[pos - 1]) {
        skipped.push(v.date);
        continue;
      }
      days.push({
        date: v.date,
        main: { choice: "option", position: pos },
        dessertPosition:
          old.dessertPosition && v.menu.desserts[old.dessertPosition - 1]
            ? old.dessertPosition
            : null,
      });
    } else {
      days.push({
        date: v.date,
        main: { choice: old.mainChoice },
        dessertPosition: old.dessertPosition,
      });
    }
  }
  return { days, skipped };
}
