"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import {
  realCreateOrg,
  realInviteUser,
  realSetOrg,
  realSetUserActive,
} from "@/lib/supabase/real-admin";

const bad = { ok: false as const, message: "Revisá los datos." };

export async function realCrearOrgAction(fd: FormData) {
  await requireRole("admin");
  const p = z.string().trim().min(2).max(120).safeParse(fd.get("name"));
  if (!p.success) return bad;
  const r = await realCreateOrg(p.data);
  revalidatePath("/admin/organizaciones");
  return r;
}

export async function realOrgAction(
  id: string,
  patch: { active?: boolean; has_dessert?: boolean },
) {
  await requireRole("admin");
  const r = await realSetOrg(z.string().uuid().parse(id), patch);
  revalidatePath("/admin/organizaciones");
  return r;
}

export async function realInvitarAction(fd: FormData) {
  await requireRole("admin");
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
  if (p.data.role !== "admin" && !z.string().uuid().safeParse(p.data.orgId).success)
    return { ok: false as const, message: "Elegí una organización." };
  const r = await realInviteUser({
    ...p.data,
    orgId: p.data.role === "admin" ? null : p.data.orgId,
  });
  revalidatePath("/admin/usuarios");
  return r;
}

export async function realUsuarioActivoAction(id: string, active: boolean) {
  await requireRole("admin");
  const r = await realSetUserActive(z.string().uuid().parse(id), active);
  revalidatePath("/admin/usuarios");
  return r;
}
