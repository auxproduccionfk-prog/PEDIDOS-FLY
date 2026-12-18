import { requireRole } from "@/lib/auth/session";
import { RealOrgs } from "../real-pages";
import { Pill } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/features/action-ui";
import { adminOrgs } from "@/lib/data/repo-admin";
import { cutoffNote } from "@/lib/rules/texts";
import { horarioOrgAction, orgAction } from "../actions";

export const metadata = { title: "Organizaciones" };

export default async function Page() {
  const sess = await requireRole("admin");
  if (sess.real) return <RealOrgs />;
  const items = await adminOrgs();
  return (
    <div className="list">
      {items.map(({ org, users }) => (
        <div key={org.id} className="li" style={{ flexWrap: "wrap", gap: 8 }}>
          <div className="tx">
            <div>
              {org.name} {!org.active && <Pill tone="neutral">Inactiva</Pill>}
            </div>
            <div className="bs">
              {users} usuarios activos · {org.hasDessert ? "con postre" : "sin postre"} ·{" "}
              {org.weeklyLimit ? `límite ${org.weeklyLimit} por semana` : "sin límite"}
            </div>
            <div className="bs">{cutoffNote(org)}</div>
          </div>
          <details style={{ flexBasis: "100%" }}>
            <summary className="bm" style={{ cursor: "pointer" }}>
              Editar horarios
            </summary>
            <ActionForm action={horarioOrgAction.bind(null, org.id)} okText="Horarios guardados.">
              <label className="bs">
                Primer horario límite (cualquier menú)
                <input
                  name="cutoffTime"
                  defaultValue={org.cutoffTime}
                  pattern="\d\d:\d\d"
                  aria-label="Primer horario"
                />
              </label>
              <label className="bs">
                Día del cierre
                <select name="cutoffDay" defaultValue={org.cutoffDay} aria-label="Día del cierre">
                  <option value="previous">Día anterior</option>
                  <option value="same">Mismo día</option>
                </select>
              </label>
              <label className="bs">
                Segundo tramo
                <select
                  name="lateMode"
                  defaultValue={org.lateWindow?.mode ?? "none"}
                  aria-label="Segundo tramo"
                >
                  <option value="none">Sin segundo tramo</option>
                  <option value="surprise">Solo menú sorpresa</option>
                  <option value="option">Solo una opción</option>
                </select>
              </label>
              <label className="bs">
                Hasta las (segundo tramo)
                <input
                  name="lateUntil"
                  defaultValue={org.lateWindow?.until ?? ""}
                  pattern="\d\d:\d\d"
                  aria-label="Hasta"
                />
              </label>
              <label className="bs">
                Opción disponible (1 a 5)
                <input
                  name="lateOption"
                  type="number"
                  min={1}
                  max={5}
                  defaultValue={org.lateWindow?.option ?? 1}
                  aria-label="Opción"
                />
              </label>
              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button className="btn fl">Guardar horarios</button>
              </div>
            </ActionForm>
          </details>
          <ActionButton action={orgAction.bind(null, org.id, { hasDessert: !org.hasDessert })}>
            {org.hasDessert ? "Quitar postre" : "Sumar postre"}
          </ActionButton>
          <ActionButton
            className="btn txt err"
            action={orgAction.bind(null, org.id, { active: !org.active })}
            confirmText={
              org.active ? `¿Desactivar ${org.name}? Sus usuarios no van a poder pedir.` : undefined
            }
          >
            {org.active ? "Desactivar" : "Activar"}
          </ActionButton>
        </div>
      ))}
    </div>
  );
}
