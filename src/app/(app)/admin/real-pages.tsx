import { Note, Pill } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/features/action-ui";
import { realOrgs, realUsers } from "@/lib/supabase/real-admin";
import {
  realCrearOrgAction,
  realInvitarAction,
  realOrgAction,
  realUsuarioActivoAction,
} from "./real-actions";

const ROLE = { user: "Usuario", hr: "RRHH", admin: "Admin" } as const;

export async function RealOrgs() {
  const orgs = await realOrgs();
  return (
    <>
      <div className="card el" style={{ marginBottom: 16 }}>
        <div className="tm" style={{ marginBottom: 8 }}>
          Nueva organización
        </div>
        <ActionForm action={realCrearOrgAction} okText="Organización creada." reset>
          <label className="tf">
            <input
              name="name"
              placeholder="Nombre de la empresa"
              aria-label="Nombre de la empresa"
              required
            />
          </label>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn fl">Crear</button>
          </div>
        </ActionForm>
      </div>
      {orgs.length === 0 && (
        <Note>
          Todavía no hay organizaciones. Creá la primera (por ejemplo, la empresa piloto).
        </Note>
      )}
      <div className="list">
        {orgs.map((o) => (
          <div key={o.id} className="li" style={{ flexWrap: "wrap", gap: 8 }}>
            <div className="tx">
              <div>
                {o.name} {!o.active && <Pill tone="neutral">Inactiva</Pill>}
              </div>
              <div className="bs">
                {o.users} usuarios activos · {o.has_dessert ? "con postre" : "sin postre"} · cierra
                a las {o.cutoff_time}
              </div>
            </div>
            <ActionButton action={realOrgAction.bind(null, o.id, { has_dessert: !o.has_dessert })}>
              {o.has_dessert ? "Quitar postre" : "Sumar postre"}
            </ActionButton>
            <ActionButton
              className="btn txt err"
              action={realOrgAction.bind(null, o.id, { active: !o.active })}
              confirmText={o.active ? `¿Desactivar ${o.name}?` : undefined}
            >
              {o.active ? "Desactivar" : "Activar"}
            </ActionButton>
          </div>
        ))}
      </div>
    </>
  );
}

export async function RealUsers({ meId }: { meId: string }) {
  const [users, orgs] = await Promise.all([realUsers(), realOrgs()]);
  return (
    <>
      <div className="card el" style={{ marginBottom: 16 }}>
        <div className="tm" style={{ marginBottom: 8 }}>
          Invitar a un usuario
        </div>
        <ActionForm action={realInvitarAction} okText="Invitación enviada." reset>
          <label className="tf">
            <input
              name="fullName"
              placeholder="Nombre y apellido"
              aria-label="Nombre y apellido"
              required
            />
          </label>
          <label className="tf">
            <input name="email" type="email" placeholder="Mail" aria-label="Mail" required />
          </label>
          <label className="tf">
            <select name="orgId" aria-label="Organización">
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label className="tf">
            <select name="role" aria-label="Perfil" defaultValue="user">
              <option value="user">Usuario</option>
              <option value="hr">RRHH</option>
              <option value="admin">Admin Fly Kitchen</option>
            </select>
          </label>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn fl">Crear y enviar invitación</button>
          </div>
        </ActionForm>
      </div>
      <div className="list">
        {users.map((u) => (
          <div
            key={u.id}
            className="li"
            style={{ flexWrap: "wrap", gap: 8, opacity: u.active ? 1 : 0.55 }}
          >
            <div className="tx">
              <div>
                {u.name} <Pill tone={u.role === "admin" ? "pri" : "neutral"}>{ROLE[u.role]}</Pill>{" "}
                {!u.active && <Pill tone="neutral">De baja</Pill>}
              </div>
              <div className="bs">
                {u.email} · {u.org}
              </div>
            </div>
            {u.id !== meId && (
              <ActionButton
                className="btn txt err"
                action={realUsuarioActivoAction.bind(null, u.id, !u.active)}
                confirmText={u.active ? `¿Dar de baja a ${u.name}?` : undefined}
              >
                {u.active ? "Dar de baja" : "Reactivar"}
              </ActionButton>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
