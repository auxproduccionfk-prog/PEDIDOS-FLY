"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { requestDataDeletion, setPhoto } from "@/lib/data/repo";

export async function fotoAction(
  dataUrl: string | null,
): Promise<{ ok: boolean; message?: string }> {
  const s = await requireUser();
  if (dataUrl !== null) {
    const p = z
      .string()
      .regex(/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/)
      .max(400_000)
      .safeParse(dataUrl);
    if (!p.success)
      return { ok: false, message: "La foto debe ser JPG, PNG o WebP de hasta 2 MB." };
  }
  await setPhoto(s.profile.id, dataUrl);
  revalidatePath("/perfil");
  return { ok: true };
}

/** Demostración: no cambia nada real; valida las reglas de la contraseña. */
export async function cambiarClaveAction(
  input: unknown,
): Promise<{ ok: boolean; message?: string }> {
  await requireUser();
  const p = z
    .object({ actual: z.string().min(1), nueva: z.string().min(10).max(128) })
    .safeParse(input);
  if (!p.success)
    return { ok: false, message: "La contraseña nueva debe tener al menos 10 caracteres." };
  return { ok: true, message: "Listo. (En el modo demostración la contraseña no cambia.)" };
}

export async function borrarDatosAction(): Promise<{ ok: boolean }> {
  const s = await requireUser();
  await requestDataDeletion(s.profile.id);
  revalidatePath("/perfil");
  return { ok: true };
}
