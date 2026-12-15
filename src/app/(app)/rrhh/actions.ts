"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { hrCreateEmployee, hrSetEmployee } from "@/lib/data/repo-admin";

export async function empleadoAction(
  userId: string,
  patch: { active?: boolean; onLeave?: boolean; diet?: string },
) {
  const s = await requireRole("hr");
  const p = z
    .object({
      active: z.boolean().optional(),
      onLeave: z.boolean().optional(),
      diet: z.enum(["general", "pathology", "gluten_free"]).optional(),
    })
    .safeParse(patch);
  if (!p.success) return { ok: false, message: "Dato inválido." };
  const r = await hrSetEmployee(s.profile.id, z.string().max(40).parse(userId), p.data);
  revalidatePath("/rrhh/empleados");
  revalidatePath("/rrhh/pedidos");
  return r;
}

export async function agregarEmpleadoAction(fd: FormData) {
  const s = await requireRole("hr");
  const p = z
    .object({
      fullName: z.string().trim().min(3).max(120),
      email: z.string().trim().email().max(160),
    })
    .safeParse({ fullName: fd.get("fullName"), email: fd.get("email") });
  if (!p.success)
    return { ok: false as const, message: "Completá nombre y apellido y un mail válido." };
  const r = await hrCreateEmployee(s.profile.id, p.data);
  revalidatePath("/rrhh/empleados");
  revalidatePath("/rrhh/pedidos");
  return r;
}
