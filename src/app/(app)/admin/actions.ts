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
