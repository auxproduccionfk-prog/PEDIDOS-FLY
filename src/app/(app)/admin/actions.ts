"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import * as r from "@/lib/data/repo-admin";

const id = z.string().min(1).max(60);
const bad = { ok: false as const, message: "Revisá los datos." };

export async function cancelarPedidoAction(orderId: string) {
  const s = await requireRole("admin");
  const res = await r.adminCancelOrder(s.profile.id, id.parse(orderId));
  revalidatePath("/admin/pedidos");
  return res;
}

export async function reclamoAction(claimId: string, fd: FormData) {
  const s = await requireRole("admin");
  const p = z
    .object({ status: z.enum(["open", "in_progress", "resolved"]), response: z.string().max(1000) })
    .safeParse({ status: fd.get("status"), response: fd.get("response") ?? "" });
  if (!p.success) return bad;
  const res = await r.adminUpdateClaim(
    s.profile.id,
    id.parse(claimId),
    p.data.status,
    p.data.response,
  );
  revalidatePath("/admin/reclamos");
  return res;
}

export async function menuAction(orgId: string, date: string, fd: FormData) {
  const s = await requireRole("admin");
  const lines = (k: string) => String(fd.get(k) ?? "").split("\n");
  const res = await r.adminSaveMenu(
    s.profile.id,
    id.parse(orgId),
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .parse(date),
    lines("mains"),
    lines("desserts"),
  );
  revalidatePath("/admin/menus");
  return res;
}

export async function orgAction(orgId: string, patch: { active?: boolean; hasDessert?: boolean }) {
  const s = await requireRole("admin");
  const p = z
    .object({ active: z.boolean().optional(), hasDessert: z.boolean().optional() })
    .safeParse(patch);
  if (!p.success) return bad;
  const res = await r.adminSetOrg(s.profile.id, id.parse(orgId), p.data);
  revalidatePath("/admin/organizaciones");
  return res;
}

export async function crearUsuarioAction(fd: FormData) {
  const s = await requireRole("admin");
  const p = z
    .object({
      fullName: z.string().trim().min(3).max(120),
      email: z.string().trim().email().max(160),
      orgId: z.string().max(60),
      role: z.enum(["user", "hr", "admin"]),
    })
    .safeParse({
      fullName: fd.get("fullName"),
      email: fd.get("email"),
      orgId: fd.get("orgId") ?? "",
      role: fd.get("role"),
    });
  if (!p.success)
    return { ok: false as const, message: "Completá nombre, un mail válido y el perfil." };
  const res = await r.adminCreateUser(s.profile.id, p.data);
  revalidatePath("/admin/usuarios");
  return res;
}

export async function usuarioActivoAction(userId: string, active: boolean) {
  const s = await requireRole("admin");
  const res = await r.adminSetUserActive(s.profile.id, id.parse(userId), active);
  revalidatePath("/admin/usuarios");
  return res;
}

export async function configAction(fd: FormData) {
  const s = await requireRole("admin");
  const p = z
    .object({ whatsappNumber: z.string().max(30), whatsappMessage: z.string().max(300) })
    .safeParse({
      whatsappNumber: fd.get("whatsappNumber") ?? "",
      whatsappMessage: fd.get("whatsappMessage") ?? "",
    });
  if (!p.success) return bad;
  const res = await r.adminSaveSettings(s.profile.id, {
    ...p.data,
    whatsappEnabled: fd.get("whatsappEnabled") === "on",
  });
  revalidatePath("/admin/configuracion");
  return res;
}

export async function crearPedidoAction(fd: FormData) {
  const s = await requireRole("admin");
  const p = z
    .object({
      userId: z.string().max(60),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      main: z.coerce.number().int().min(1).max(5),
      dessert: z.coerce.number().int().min(0).max(2),
    })
    .safeParse({
      userId: fd.get("userId"),
      date: fd.get("date"),
      main: fd.get("main"),
      dessert: fd.get("dessert") ?? 0,
    });
  if (!p.success) return { ok: false as const, message: "Elegí persona, fecha y plato." };
  const res = await r.adminCreateOrder(s.profile.id, {
    userId: p.data.userId,
    date: p.data.date,
    main: p.data.main,
    dessert: p.data.dessert || null,
  });
  revalidatePath("/admin/pedidos");
  return res;
}

export async function horarioOrgAction(orgId: string, fd: FormData) {
  const s = await requireRole("admin");
  const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
  const p = z
    .object({
      cutoffTime: hhmm,
      cutoffDay: z.enum(["previous", "same"]),
      lateUntil: z.string().max(5),
      lateMode: z.enum(["none", "surprise", "option"]),
      lateOption: z.coerce.number().int().min(1).max(5),
    })
    .safeParse({
      cutoffTime: fd.get("cutoffTime"),
      cutoffDay: fd.get("cutoffDay"),
      lateUntil: fd.get("lateUntil") ?? "",
      lateMode: fd.get("lateMode"),
      lateOption: fd.get("lateOption") ?? 1,
    });
  if (!p.success) return { ok: false as const, message: "Revisá los horarios (formato HH:MM)." };
  let lateWindow = null;
  if (p.data.lateMode !== "none") {
    if (!hhmm.safeParse(p.data.lateUntil).success || p.data.lateUntil <= p.data.cutoffTime)
      return {
        ok: false as const,
        message: "El segundo horario tiene que ser posterior al primero.",
      };
    lateWindow =
      p.data.lateMode === "surprise"
        ? { until: p.data.lateUntil, mode: "surprise" as const }
        : { until: p.data.lateUntil, mode: "option" as const, option: p.data.lateOption };
  }
  const res = await r.adminSetOrg(s.profile.id, id.parse(orgId), {
    cutoffTime: p.data.cutoffTime,
    cutoffDay: p.data.cutoffDay,
    lateWindow,
  });
  revalidatePath("/admin/organizaciones");
  return res;
}
