"use server";

import { redirect } from "next/navigation";
import { endSession, requireUser } from "@/lib/auth/session";
import { acceptTerms } from "@/lib/data/repo";
import { supabaseServer } from "@/lib/supabase/server";

export async function logoutAction() {
  await endSession();
  redirect("/ingresar");
}

/** Solo admins (PLAN §6.1). En el modo demostración equivale a cerrar la sesión propia. */
export async function logoutAllAction() {
  const s = await requireUser();
  if (s.profile.role !== "admin") return;
  await endSession();
  redirect("/ingresar");
}

export async function acceptTermsAction() {
  const s = await requireUser();
  if (s.real) {
    const sb = await supabaseServer();
    await sb
      .from("profiles")
      .update({ terms_version: "2026-12", terms_accepted_at: new Date().toISOString() })
      .eq("id", s.profile.id);
    return;
  }
  await acceptTerms(s.profile.id);
}
