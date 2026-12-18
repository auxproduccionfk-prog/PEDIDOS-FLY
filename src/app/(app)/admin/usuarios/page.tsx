import { Note, Pill } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/features/action-ui";
import { getDb } from "@/lib/data/repo";
import { adminUsers } from "@/lib/data/repo-admin";
import { requireRole } from "@/lib/auth/session";
import { RealUsers } from "../real-pages";
import { crearUsuarioAction, usuarioActivoAction } from "../actions";

export const metadata = { title: "Usuarios" };
const ROLE = { user: "Usuario", hr: "RRHH", admin: "Admin" } as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { profile: me, real } = await requireRole("admin");
  if (real) return <RealUsers meId={me.id} />;
  const sp = await searchParams;
  const users = await adminUsers(sp.q);
  const orgs = getDb().orgs;
  return (
    <>
      <div className="card el" style={{ marginBottom: 16 }}>
        <div className="tm" style={{ marginBottom: 8 }}>
          Dar de alta un usuario
        </div>
        <ActionForm action={crearUsuarioAction} okText="Usuario creado." reset>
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
            <select name="orgId" aria-label="Organización" defaultValue={orgs[0]?.id}>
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
      <form method="get" className="tf" style={{ margin: "8px 0 16px" }}>
        <input
          name="q"
          defaultValue={sp.q}
          placeholder="Buscar por nombre o mail"
          aria-label="Buscar usuarios"
        />
      </form>
      <Note>
        Revisión de accesos: los admins son{" "}
        {users.filter((u) => u.p.role === "admin" && u.p.active).length} activos. Los admins tienen
        todos los permisos.
      </Note>
      <div className="list" style={{ marginTop: 16 }}>
        {users.map(({ p, orgName }) => (
          <div
            key={p.id}
            className="li"
            style={{ flexWrap: "wrap", gap: 8, opacity: p.active ? 1 : 0.55 }}
          >
            <div className="tx">
              <div>
                {p.fullName}{" "}
                <Pill tone={p.role === "admin" ? "pri" : "neutral"}>{ROLE[p.role]}</Pill>{" "}
                {!p.active && <Pill tone="neutral">De baja</Pill>}
              </div>
              <div className="bs">
                {p.email} · {orgName}
              </div>
            </div>
            {p.id !== me.id && (
              <ActionButton
                className="btn txt err"
                action={usuarioActivoAction.bind(null, p.id, !p.active)}
                confirmText={p.active ? `¿Dar de baja a ${p.fullName}?` : undefined}
              >
                {p.active ? "Dar de baja" : "Reactivar"}
              </ActionButton>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
