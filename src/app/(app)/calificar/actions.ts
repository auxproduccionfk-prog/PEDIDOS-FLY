"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { rateOrder } from "@/lib/data/repo";

export async function calificarAction(input: unknown): Promise<{ ok: boolean; message?: string }> {
  const s = await requireRole("user", "hr");
  const p = z
    .object({
      orderId: z.string().max(40),
      stars: z.number().int().min(1).max(5),
      comment: z.string().max(500),
    })
    .safeParse(input);
  if (!p.success) return { ok: false, message: "Elegí de 1 a 5 estrellas." };
  const res = await rateOrder(s.profile.id, p.data.orderId, p.data.stars, p.data.comment);
  revalidatePath("/calificar");
  revalidatePath("/inicio");
  return res;
}
