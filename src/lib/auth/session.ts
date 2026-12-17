/**
 * Sesión del modo demostración: una cookie con el id del usuario de ejemplo.
 * Cuando esté Supabase Auth se reemplaza por la sesión real; `requireUser` y compañía no cambian.
 */
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getOrganization, getProfile } from "@/lib/data/repo";
import type { Organization, Profile, Role } from "@/lib/data/types";
import { homeFor } from "@/components/layout/nav-config";
import { realModeEnabled, supabaseServer } from "@/lib/supabase/server";
import { realSession } from "@/lib/supabase/real-session";

export const SESSION_COOKIE = "demo_uid";

export type SessionData = { profile: Profile; organization: Organization | null; real?: boolean };

export async function getSession(): Promise<SessionData | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (id) {
    const profile = await getProfile(id);
    if (profile) return { profile, organization: await getOrganization(profile.organizationId) };
  }
  if (realModeEnabled()) {
    const r = await realSession();
    if (r) return { ...r, real: true };
  }
  return null;
}

export async function requireUser(): Promise<SessionData> {
  const s = await getSession();
  if (!s) redirect("/ingresar");
  return s;
}

/** Corta con redirección al inicio del perfil si el rol no está permitido. */
export async function requireRole(...roles: Role[]): Promise<SessionData> {
  const s = await requireUser();
  if (!roles.includes(s.profile.role)) redirect(homeFor(s.profile.role));
  return s;
}

export async function startSession(userId: string, remember: boolean): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  if (realModeEnabled()) await (await supabaseServer()).auth.signOut();
}
