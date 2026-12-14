/** Tipos del dominio. Espejan el esquema de la base (PLAN §5) con nombres en inglés. */
import type { CutoffRules } from "@/lib/rules/phase";

export type Role = "user" | "hr" | "admin";
export type Diet = "general" | "pathology" | "gluten_free";
export type MainChoice = "option" | "pathology" | "gluten_free" | "surprise";

export type Organization = CutoffRules & {
  id: string;
  name: string;
  active: boolean;
  serviceDays: boolean[]; // [lun..dom]
  hasDessert: boolean;
  dietPathology: boolean;
  dietGlutenFree: boolean;
  weeklyLimit: number | null;
};

export type Profile = {
  id: string;
  organizationId: string | null;
  role: Role;
  fullName: string;
  email: string;
  dni: string | null;
  diet: Diet;
  onLeave: boolean;
  active: boolean;
  termsAcceptedAt: string | null;
  photoUrl: string | null;
  deletionRequestedAt: string | null;
  passwordChangedLabel: string;
};

export type MenuDay = {
  date: string; // YYYY-MM-DD
  hasService: boolean;
  isHoliday: boolean;
  holidayName?: string;
  mains: string[]; // posición 1..5 = índice + 1
  desserts: string[]; // posición 1..2
};

export type OrderEvent = {
  event: "created" | "modified" | "cancelled";
  at: string;
  actorName: string;
  detail?: string;
};

export type Order = {
  id: string;
  organizationId: string;
  userId: string;
  serviceDate: string;
  mainChoice: MainChoice;
  mainPosition: number | null;
  mainName: string;
  dessertPosition: number | null;
  dessertName: string | null;
  cancelledAt: string | null;
  events: OrderEvent[];
};

export type Rating = {
  orderId: string;
  userId: string;
  stars: number;
  comment: string | null;
  at: string;
};

export type ClaimReason = "late" | "missing" | "wrong" | "bad_condition" | "other";
export type ClaimStatus = "open" | "in_progress" | "resolved";
export type Claim = {
  id: string;
  orderId: string;
  userId: string;
  organizationId: string;
  reason: ClaimReason;
  description: string;
  status: ClaimStatus;
  response: string | null;
  createdAt: string;
};

export type AppSettings = {
  whatsappNumber: string;
  whatsappIsSample: boolean;
  whatsappMessage: string;
  whatsappEnabled: boolean;
};

export type Session = { profile: Profile; organization: Organization | null };

/** Un día del borrador de pedido que arma el usuario. */
export type DraftDay = {
  date: string;
  /** null = no consume. */
  main: { choice: MainChoice; position?: number } | null;
  /** null = no consume. */
  dessertPosition: number | null;
};

export type DayError = { date: string; message: string };
export type SaveResult = { ok: true; saved: number } | { ok: false; errors: DayError[] };

export const CLAIM_REASONS: Record<ClaimReason, string> = {
  late: "Llegó tarde",
  missing: "Faltó la vianda o el postre",
  wrong: "Plato equivocado",
  bad_condition: "Llegó en mal estado o fría",
  other: "Otro",
};
export const CLAIM_STATUS: Record<ClaimStatus, string> = {
  open: "Abierto",
  in_progress: "En curso",
  resolved: "Resuelto",
};
