"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { cancelOrder, createClaim } from "@/lib/data/repo";
import type { ClaimReason } from "@/lib/data/types";

export type ActionResult = { ok: boolean; message?: string };

export async function cancelarAction(orderId: string): Promise<ActionResult> {
  const s = await requireRole("user", "hr");
  const res = await cancelOrder(s.profile.id, z.string().max(40).parse(orderId));
  revalidatePath("/mis-pedidos");
  revalidatePath("/inicio");
  return res;
}

const claimSchema = z.object({
  orderId: z.string().max(40),
  reason: z.enum(["late", "missing", "wrong", "bad_condition", "other"]),
  description: z.string().max(1000),
});

export async function reportarAction(input: unknown): Promise<ActionResult> {
  const s = await requireRole("user", "hr");
  const p = claimSchema.safeParse(input);
  if (!p.success) return { ok: false, message: "Completá el motivo del problema." };
  const res = await createClaim(
    s.profile.id,
    p.data.orderId,
    p.data.reason as ClaimReason,
    p.data.description,
  );
  revalidatePath("/mis-pedidos");
  return res;
}
