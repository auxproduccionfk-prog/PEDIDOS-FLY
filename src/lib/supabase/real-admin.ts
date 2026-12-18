import "server-only";
import { headers } from "next/headers";
import { supabaseAdmin } from "./admin";
import { supabaseServer } from "./server";

export type RealOrg = {
  id: string;
  name: string;
  active: boolean;
  has_dessert: boolean;
  cutoff_time: string;
  weekly_limit: number | null;
  users: number;
};
export type Res = { ok: boolean; message?: string };

export async function realOrgs(): Promise<RealOrg[]> {
  const sb = await supabaseServer();
  const { data: orgs } = await sb
    .from("organizations")
    .select("id, name, active, has_dessert, cutoff_time, weekly_limit")
    .order("name");
  const { data: profs } = await sb.from("profiles").select("organization_id").eq("active", true);
  return (orgs ?? []).map((o) => ({
    ...o,
    cutoff_time: String(o.cutoff_time).slice(0, 5),
    users: (profs ?? []).filter((p) => p.organization_id === o.id).length,
  }));
}

export async function realCreateOrg(name: string): Promise<Res> {
  const sb = await supabaseServer();
  const { error } = await sb.from("organizations").insert({ name: name.trim() });
  if (error)
    return {
      ok: false,
      message:
        error.code === "23505"
          ? "Ya existe una organización con ese nombre."
          : "No se pudo crear la organización.",
    };
  return { ok: true, message: "Organización creada." };
}

export async function realSetOrg(
  id: string,
  patch: {
    active?: boolean;
    has_dessert?: boolean;
    cutoff_time?: string;
    weekly_limit?: number | null;
  },
): Promise<Res> {
  const sb = await supabaseServer();
  const { error } = await sb.from("organizations").update(patch).eq("id", id);
  return error ? { ok: false, message: "No se pudo guardar." } : { ok: true };
}

export async function realUsers() {
  const sb = await supabaseServer();
  const { data } = await sb
    .from("profiles")
    .select("id, full_name, email, role, active, organizations(name)")
    .order("full_name");
  return (data ?? []).map((p) => ({
    id: p.id as string,
    name: p.full_name as string,
    email: String(p.email),
    role: p.role as "user" | "hr" | "admin",
    active: p.active as boolean,
    org: (p.organizations as unknown as { name: string } | null)?.name ?? "Fly Kitchen",
  }));
}

export async function realInviteUser(v: {
  fullName: string;
  email: string;
  orgId: string | null;
  role: "user" | "hr" | "admin";
}): Promise<Res> {
  const admin = supabaseAdmin();
  if (!admin) return { ok: false, message: "Falta cargar SUPABASE_SERVICE_ROLE_KEY en Vercel." };
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const { data, error } = await admin.auth.admin.inviteUserByEmail(v.email, {
    redirectTo: `${origin}/crear-clave`,
  });
  if (error || !data.user) {
    return {
      ok: false,
      message: error?.message.includes("already")
        ? "Ya existe un usuario con ese mail."
        : "No se pudo enviar la invitación.",
    };
  }
  const sb = await supabaseServer();
  const { error: e2 } = await sb.from("profiles").insert({
    id: data.user.id,
    organization_id: v.role === "admin" ? null : v.orgId,
    role: v.role,
    full_name: v.fullName,
    email: v.email,
  });
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, message: "No se pudo crear el perfil. Revisá la organización." };
  }
  return { ok: true, message: "Invitación enviada. Le llega un mail para crear su contraseña." };
}

export async function realSetUserActive(id: string, active: boolean): Promise<Res> {
  const sb = await supabaseServer();
  const { error } = await sb.from("profiles").update({ active }).eq("id", id);
  return error
    ? {
        ok: false,
        message: error.message.includes("admin")
          ? "Tiene que quedar al menos un admin activo."
          : "No se pudo guardar.",
      }
    : { ok: true };
}
