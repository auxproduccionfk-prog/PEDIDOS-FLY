/**
 * Capa de datos para RRHH y Admin (modo demostración, en memoria).
 * Igual que repo.ts: cuando esté Supabase, se reemplaza la implementación.
 */
import "server-only";
import { addDays } from "@/lib/format/dates";
import { getDb, isServed, now, saveWeekOrders, todayIso } from "./repo";
import type { ClaimStatus, Diet, MenuDay, Order, Organization, Profile, Role } from "./types";

type AuditEntry = { at: string; actor: string; action: string; detail: string };
const g = globalThis as unknown as { __demoAudit?: AuditEntry[] };
const auditLog = () => (g.__demoAudit ??= []);
export function audit(actor: Profile, action: string, detail: string) {
  auditLog().unshift({ at: now().toISOString(), actor: actor.fullName, action, detail });
}
export async function getAudit() {
  return auditLog().slice(0, 200);
}

const actor = (id: string) => getDb().profiles.find((p) => p.id === id)!;
export type Fail = { ok: false; message: string };
export type Done = { ok: true; message?: string };

/* ---------- RRHH ---------- */

export type HrWeek = {
  org: Organization;
  days: string[];
  rows: { p: Profile; cells: (Order | null)[] }[];
};
export async function hrWeek(hrId: string, weekStart: string): Promise<HrWeek | null> {
  const d = getDb();
  const me = actor(hrId);
  const org = d.orgs.find((o) => o.id === me.organizationId);
  if (!org) return null;
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).filter(
    (_, i) => org.serviceDays[i],
  );
  const rows = d.profiles
    .filter((p) => p.organizationId === org.id && p.role !== "admin")
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
    .map((p) => ({
      p,
      cells: days.map(
        (date) =>
          d.orders.find((o) => o.userId === p.id && o.serviceDate === date && !o.cancelledAt) ??
          null,
      ),
    }));
  return { org, days, rows };
}

export async function hrSetEmployee(
  hrId: string,
  userId: string,
  patch: { active?: boolean; onLeave?: boolean; diet?: Diet },
): Promise<Done | Fail> {
  const me = actor(hrId);
  const p = getDb().profiles.find((x) => x.id === userId);
  if (me.role !== "hr" && me.role !== "admin") return { ok: false, message: "No tenés permiso." };
  if (!p || p.role === "admin" || (me.role === "hr" && p.organizationId !== me.organizationId))
    return { ok: false, message: "No encontramos a esa persona." };
  if (patch.active === false && p.id === me.id)
    return { ok: false, message: "No podés darte de baja a vos mismo." };
  Object.assign(p, patch);
  audit(me, "empleado", `${p.fullName}: ${JSON.stringify(patch)}`);
  return { ok: true };
}

/** RRHH agrega un empleado (perfil Usuario) a su propia organización. */
export async function hrCreateEmployee(
  hrId: string,
  v: { fullName: string; email: string },
): Promise<Done | Fail> {
  const me = actor(hrId);
  if (me.role !== "hr" || !me.organizationId) return { ok: false, message: "No tenés permiso." };
  const res = await adminCreateUser(hrId, { ...v, orgId: me.organizationId, role: "user" }, true);
  return res;
}

/* ---------- Admin: pedidos ---------- */

export type AdminOrder = { order: Order; userName: string; orgName: string; served: boolean };
export async function adminOrders(f: {
  orgId?: string;
  from?: string;
  to?: string;
}): Promise<AdminOrder[]> {
  const d = getDb();
  const from = f.from ?? addDays(todayIso(), -7);
  const to = f.to ?? addDays(todayIso(), 14);
  return d.orders
    .filter(
      (o) =>
        (!f.orgId || o.organizationId === f.orgId) && o.serviceDate >= from && o.serviceDate <= to,
    )
    .sort(
      (a, b) =>
        a.serviceDate.localeCompare(b.serviceDate) ||
        a.organizationId.localeCompare(b.organizationId),
    )
    .slice(0, 300)
    .map((o) => ({
      order: o,
      userName: d.profiles.find((p) => p.id === o.userId)?.fullName ?? "—",
      orgName: d.orgs.find((x) => x.id === o.organizationId)?.name ?? "—",
      served: isServed(o),
    }));
}

export async function adminCancelOrder(adminId: string, orderId: string): Promise<Done | Fail> {
  const me = actor(adminId);
  const o = getDb().orders.find((x) => x.id === orderId);
  if (me.role !== "admin" || !o || o.cancelledAt)
    return { ok: false, message: "No se pudo sacar el pedido." };
  o.cancelledAt = now().toISOString();
  o.events.push({
    event: "cancelled",
    at: o.cancelledAt,
    actorName: me.fullName,
    detail: "por Fly Kitchen",
  });
  audit(me, "pedido", `Sacó el pedido de ${actor(o.userId).fullName} del ${o.serviceDate}`);
  return { ok: true };
}

/* ---------- Admin: reportes ---------- */

export async function adminStats(weekStart: string, orgId?: string) {
  const d = getDb();
  const to = addDays(weekStart, 6);
  const week = d.orders.filter(
    (o) => !o.cancelledAt && o.serviceDate >= weekStart && o.serviceDate <= to,
  );
  const byDay = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, count: week.filter((o) => o.serviceDate === date).length };
  });
  const byOrg = d.orgs
    .filter((o) => !orgId || o.id === orgId)
    .map((o) => ({
      name: o.name,
      count: week.filter((x) => x.organizationId === o.id).length,
    }));
  const mains = new Map<string, number>();
  week.forEach((o) => mains.set(o.mainName, (mains.get(o.mainName) ?? 0) + 1));
  const top = [...mains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const avg = d.ratings.length ? d.ratings.reduce((s, r) => s + r.stars, 0) / d.ratings.length : 0;
  const lastRatings = d.ratings
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8)
    .map((r) => ({
      ...r,
      userName: actor(r.userId).fullName,
      mainName: d.orders.find((o) => o.id === r.orderId)?.mainName ?? "",
    }));
  return {
    total: week.length,
    byDay,
    byOrg,
    top,
    avg,
    ratings: d.ratings.length,
    openClaims: d.claims.filter((c) => c.status !== "resolved").length,
    pendingRatings: d.orders.filter(
      (o) => isServed(o) && !d.ratings.some((r) => r.orderId === o.id),
    ).length,
    lastRatings,
  };
}

export async function openClaimsCount() {
  return getDb().claims.filter((c) => c.status !== "resolved").length;
}

/* ---------- Admin: reclamos ---------- */

export async function adminClaims() {
  const d = getDb();
  return d.claims
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((c) => ({
      claim: c,
      userName: actor(c.userId).fullName,
      orgName: d.orgs.find((o) => o.id === c.organizationId)?.name ?? "—",
      order: d.orders.find((o) => o.id === c.orderId) ?? null,
    }));
}
export async function adminUpdateClaim(
  adminId: string,
  id: string,
  status: ClaimStatus,
  response: string,
): Promise<Done | Fail> {
  const me = actor(adminId);
  const c = getDb().claims.find((x) => x.id === id);
  if (me.role !== "admin" || !c) return { ok: false, message: "No se pudo actualizar el reclamo." };
  c.status = status;
  c.response = response.trim().slice(0, 1000) || null;
  audit(me, "reclamo", `Reclamo de ${actor(c.userId).fullName}: ${status}`);
  return { ok: true };
}

/* ---------- Admin: menús ---------- */

export async function adminMenuWeek(
  orgId: string,
  weekStart: string,
): Promise<{ date: string; menu: MenuDay | null }[]> {
  const m = getDb().menus.get(orgId);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, menu: m?.get(date) ?? null };
  });
}
export async function adminSaveMenu(
  adminId: string,
  orgId: string,
  date: string,
  mains: string[],
  desserts: string[],
): Promise<Done | Fail> {
  const me = actor(adminId);
  const d = getDb();
  if (me.role !== "admin" || !d.orgs.some((o) => o.id === orgId))
    return { ok: false, message: "No se pudo guardar el menú." };
  const clean = (a: string[], max: number) =>
    a
      .map((x) => x.trim().slice(0, 160))
      .filter(Boolean)
      .slice(0, max);
  const m = d.menus.get(orgId) ?? new Map<string, MenuDay>();
  d.menus.set(orgId, m);
  const prev = m.get(date);
  m.set(date, {
    date,
    hasService: true,
    isHoliday: false,
    ...prev,
    mains: clean(mains, 5),
    desserts: clean(desserts, 2),
  });
  audit(me, "menú", `Editó el menú del ${date} (${d.orgs.find((o) => o.id === orgId)?.name})`);
  return { ok: true };
}

/* ---------- Admin: organizaciones y usuarios ---------- */

export async function adminOrgs() {
  const d = getDb();
  return d.orgs.map((o) => ({
    org: o,
    users: d.profiles.filter((p) => p.organizationId === o.id && p.active).length,
  }));
}
export async function adminSetOrg(
  adminId: string,
  id: string,
  patch: Partial<
    Pick<
      Organization,
      "active" | "weeklyLimit" | "hasDessert" | "cutoffTime" | "cutoffDay" | "lateWindow"
    >
  >,
): Promise<Done | Fail> {
  const me = actor(adminId);
  const o = getDb().orgs.find((x) => x.id === id);
  if (me.role !== "admin" || !o) return { ok: false, message: "No se pudo guardar." };
  Object.assign(o, patch);
  audit(me, "organización", `${o.name}: ${JSON.stringify(patch)}`);
  return { ok: true };
}

export async function adminUsers(q?: string) {
  const d = getDb();
  const s = q?.trim().toLowerCase();
  return d.profiles
    .filter((p) => !s || p.fullName.toLowerCase().includes(s) || p.email.toLowerCase().includes(s))
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
    .slice(0, 200)
    .map((p) => ({
      p,
      orgName: d.orgs.find((o) => o.id === p.organizationId)?.name ?? "Fly Kitchen",
    }));
}
export async function adminCreateUser(
  adminId: string,
  v: { fullName: string; email: string; orgId: string; role: Role },
  viaHr = false,
): Promise<Done | Fail> {
  const me = actor(adminId);
  const d = getDb();
  if (me.role !== "admin" && !viaHr) return { ok: false, message: "No tenés permiso." };
  const email = v.email.trim().toLowerCase();
  if (d.profiles.some((p) => p.email === email))
    return { ok: false, message: "Ya existe un usuario con ese mail." };
  if (v.role !== "admin" && !d.orgs.some((o) => o.id === v.orgId))
    return { ok: false, message: "Elegí una organización." };
  d.profiles.push({
    id: `u-new-${++d.seq}`,
    organizationId: v.role === "admin" ? null : v.orgId,
    role: v.role,
    fullName: v.fullName.trim(),
    email,
    dni: null,
    diet: "general",
    onLeave: false,
    active: true,
    termsAcceptedAt: null,
    photoUrl: null,
    deletionRequestedAt: null,
    passwordChangedLabel: "Sin cambiar",
  });
  audit(me, "usuario", `Alta de ${v.fullName.trim()} (${v.role})`);
  return { ok: true, message: "Listo. En la versión real se envía el mail de invitación." };
}
export async function adminSetUserActive(
  adminId: string,
  userId: string,
  active: boolean,
): Promise<Done | Fail> {
  const me = actor(adminId);
  const p = getDb().profiles.find((x) => x.id === userId);
  if (me.role !== "admin" || !p) return { ok: false, message: "No se pudo guardar." };
  if (
    !active &&
    p.role === "admin" &&
    getDb().profiles.filter((x) => x.role === "admin" && x.active).length <= 1
  )
    return { ok: false, message: "Tiene que quedar al menos un admin activo." };
  if (!active && p.id === me.id)
    return { ok: false, message: "No podés darte de baja a vos mismo." };
  p.active = active;
  audit(me, "usuario", `${active ? "Reactivó" : "Dio de baja"} a ${p.fullName}`);
  return { ok: true };
}

/* ---------- Admin: configuración ---------- */

export async function adminSaveSettings(
  adminId: string,
  v: { whatsappNumber: string; whatsappMessage: string; whatsappEnabled: boolean },
): Promise<Done | Fail> {
  const me = actor(adminId);
  if (me.role !== "admin") return { ok: false, message: "No tenés permiso." };
  const num = v.whatsappNumber.replace(/\D/g, "");
  if (v.whatsappEnabled && num.length < 10)
    return { ok: false, message: "Escribí el número con código de país, solo números." };
  const s = getDb().settings;
  s.whatsappNumber = num;
  s.whatsappIsSample = false;
  s.whatsappMessage = v.whatsappMessage.trim().slice(0, 300);
  s.whatsappEnabled = v.whatsappEnabled;
  audit(me, "configuración", "Cambió el WhatsApp de ayuda");
  return { ok: true };
}

/** Alta de un pedido por Fly Kitchen para cualquier usuario (sin límites de horario ni de cupo). */
export async function adminCreateOrder(
  adminId: string,
  v: { userId: string; date: string; main: number; dessert: number | null },
): Promise<Done | Fail> {
  const me = actor(adminId);
  if (me.role !== "admin") return { ok: false, message: "No tenés permiso." };
  const res = await saveWeekOrders(adminId, v.userId, [
    {
      date: v.date,
      main: { choice: "option", position: v.main },
      dessertPosition: v.dessert,
    },
  ]);
  if (!res.ok)
    return { ok: false, message: res.errors[0]?.message ?? "No se pudo crear el pedido." };
  audit(me, "pedido", `Cargó un pedido a ${actor(v.userId).fullName} para el ${v.date}`);
  return { ok: true, message: "Pedido cargado." };
}

export async function adminUserOptions() {
  return getDb()
    .profiles.filter((p) => p.active && p.role !== "admin" && !p.onLeave)
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
    .map((p) => ({ id: p.id, name: p.fullName }));
}
