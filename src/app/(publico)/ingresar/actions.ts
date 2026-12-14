"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkLogin } from "@/lib/data/repo";
import { startSession } from "@/lib/auth/session";
import { clearFailures, isBlocked, needsCaptcha, recordFailure } from "@/lib/auth/login-guard";
import { homeFor } from "@/components/layout/nav-config";

export type LoginState = { error?: string; captcha?: boolean; email?: string };

const schema = z.object({
  email: z.string().trim().min(1).max(200),
  password: z.string().min(1).max(200),
});

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success)
    return { error: "Escribí tu mail y tu contraseña.", email: String(form.get("email") ?? "") };
  const { email, password } = parsed.data;

  if (isBlocked(email)) {
    return { error: "Demasiados intentos. Probá de nuevo en 15 minutos.", captcha: true, email };
  }
  // Captcha simulado (Cloudflare Turnstile queda para cuando se active)
  if (needsCaptcha(email) && form.get("captcha") !== "on") {
    return { error: "Confirmá que no sos un robot para continuar.", captcha: true, email };
  }
  const profile = await checkLogin(email, password);
  if (!profile) {
    recordFailure(email);
    return { error: "Mail o contraseña incorrectos.", captcha: needsCaptcha(email), email };
  }
  clearFailures(email);
  await startSession(profile.id, form.get("remember") === "on");
  redirect(homeFor(profile.role));
}
