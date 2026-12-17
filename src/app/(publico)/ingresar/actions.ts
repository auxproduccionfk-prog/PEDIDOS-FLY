"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { checkLogin } from "@/lib/data/repo";
import { startSession } from "@/lib/auth/session";
import { clearFailures, isBlocked, needsCaptcha, recordFailure } from "@/lib/auth/login-guard";
import { demoModeEnabled, realModeEnabled, supabaseServer } from "@/lib/supabase/server";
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
  // 1) Cuentas de demostración (solo si el modo demo no está apagado)
  const demo = demoModeEnabled() ? await checkLogin(email, password) : null;
  if (demo) {
    clearFailures(email);
    await startSession(demo.id, form.get("remember") === "on");
    redirect(homeFor(demo.role));
  }
  // 2) Cuentas reales (Supabase Auth)
  if (realModeEnabled()) {
    const sb = await supabaseServer();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (!error && data.user) {
      const { data: p } = await sb
        .from("profiles")
        .select("role, active")
        .eq("id", data.user.id)
        .maybeSingle();
      if (p?.active) {
        clearFailures(email);
        redirect(homeFor(p.role));
      }
      await sb.auth.signOut();
      recordFailure(email);
      return { error: "Tu usuario no está habilitado. Escribile a Fly Kitchen.", email };
    }
  }
  recordFailure(email);
  return { error: "Mail o contraseña incorrectos.", captcha: needsCaptcha(email), email };
}
