import "server-only";
import type { Organization, Profile } from "@/lib/data/types";
import { supabaseServer } from "./server";

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : "");

type OrgRow = {
  id: string;
  name: string;
  active: boolean;
  service_days: boolean[];
  has_dessert: boolean;
  diet_pathology: boolean;
  diet_gluten_free: boolean;
  cutoff_time: string;
  cutoff_day: "previous" | "same";
  late_window_enabled: boolean;
  late_window_until: string | null;
  late_window_mode: "surprise" | "option";
  late_window_option: number | null;
  weekly_limit: number | null;
};

function mapOrg(o: OrgRow): Organization {
  return {
    id: o.id,
    name: o.name,
    active: o.active,
    serviceDays: o.service_days,
    hasDessert: o.has_dessert,
    dietPathology: o.diet_pathology,
    dietGlutenFree: o.diet_gluten_free,
    cutoffTime: hhmm(o.cutoff_time),
    cutoffDay: o.cutoff_day,
    lateWindow: o.late_window_enabled
      ? {
          until: hhmm(o.late_window_until),
          mode: o.late_window_mode,
          ...(o.late_window_option ? { option: o.late_window_option } : {}),
        }
      : null,
    weeklyLimit: o.weekly_limit,
  } as Organization;
}

/** Perfil y organización de la persona con sesión real; null si no hay sesión o está dada de baja. */
export async function realSession(): Promise<{
  profile: Profile;
  organization: Organization | null;
} | null> {
  const sb = await supabaseServer();
  const { data: auth } = await sb.auth.getUser(); // valida el JWT contra Supabase
  if (!auth.user) return null;
  const { data: p } = await sb
    .from("profiles")
    .select(
      "id, organization_id, role, full_name, email, dni, diet, on_leave, active, photo_path, terms_accepted_at, deletion_requested_at",
    )
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!p || !p.active) return null;
  let organization: Organization | null = null;
  if (p.organization_id) {
    const { data: o } = await sb
      .from("organizations")
      .select("*")
      .eq("id", p.organization_id)
      .maybeSingle();
    if (o) organization = mapOrg(o as OrgRow);
  }
  const last = auth.user.last_sign_in_at;
  return {
    profile: {
      id: p.id,
      organizationId: p.organization_id,
      role: p.role,
      fullName: p.full_name,
      email: String(p.email),
      dni: p.dni,
      diet: p.diet,
      onLeave: p.on_leave,
      active: p.active,
      termsAcceptedAt: p.terms_accepted_at,
      photoUrl: null,
      deletionRequestedAt: p.deletion_requested_at,
      passwordChangedLabel: last ? "Cuenta con acceso" : "Sin cambiar",
    },
    organization,
  };
}
