"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { saveWeekOrders } from "@/lib/data/repo";
import type { DraftDay, SaveResult } from "@/lib/data/types";

const day = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  main: z.string().max(20),
  dessert: z.string().max(5),
});
const schema = z.array(day).max(7);

function toDraft(d: z.infer<typeof day>): DraftDay {
  const dessertPosition = d.dessert === "none" ? null : Number(d.dessert) || null;
  if (d.main === "none") return { date: d.date, main: null, dessertPosition: null };
  if (d.main.startsWith("opt:"))
    return {
      date: d.date,
      main: { choice: "option", position: Number(d.main.slice(4)) },
      dessertPosition,
    };
  if (d.main === "pathology" || d.main === "gluten_free" || d.main === "surprise") {
    return {
      date: d.date,
      main: { choice: d.main },
      dessertPosition: d.main === "surprise" ? null : dessertPosition,
    };
  }
  return { date: d.date, main: null, dessertPosition: null };
}

/** "Finalizar pedido": se guarda todo junto y se valida de nuevo en el servidor. */
export async function finalizarAction(input: unknown): Promise<SaveResult> {
  const s = await requireRole("user", "hr");
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      errors: [{ date: "", message: "No pudimos leer tu pedido. Probá de nuevo." }],
    };
  const res = await saveWeekOrders(s.profile.id, s.profile.id, parsed.data.map(toDraft));
  if (res.ok) {
    ["/inicio", "/mis-pedidos", "/pedir"].forEach((p) => revalidatePath(p));
  }
  return res;
}
