import { Note } from "@/components/ui";
import { ActionForm } from "@/components/features/action-ui";
import { requireRole } from "@/lib/auth/session";
import { currentMonday } from "@/lib/data/repo";
import { hrWeek } from "@/lib/data/repo-admin";
import { agregarEmpleadoAction } from "../actions";
import { EmpleadoRow } from "./empleado-row";

export const metadata = { title: "Empleados" };

export default async function Page() {
  const { profile } = await requireRole("hr");
  const w = await hrWeek(profile.id, currentMonday());
  if (!w) return <Note tone="warn">Tu usuario no tiene organización asignada.</Note>;
  return (
    <>
      <details className="card el" style={{ marginBottom: 16 }}>
        <summary className="tm" style={{ cursor: "pointer" }}>
          Agregar empleado
        </summary>
        <ActionForm
          action={agregarEmpleadoAction}
          okText="Empleado agregado. Le llega un mail para crear su contraseña."
          reset
        >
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
          <p className="bs" style={{ margin: 0 }}>
            Le llega un mail para crear su contraseña.
          </p>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn fl">Agregar</button>
          </div>
        </ActionForm>
      </details>
      <Note>Desde acá también podés dar de baja, marcar licencia y cambiar la dieta.</Note>
      <div className="list" style={{ marginTop: 16 }}>
        {w.rows.map(({ p }) => (
          <EmpleadoRow
            key={p.id}
            id={p.id}
            name={p.fullName}
            email={p.email}
            diet={p.diet}
            onLeave={p.onLeave}
            active={p.active}
            me={p.id === profile.id}
          />
        ))}
      </div>
    </>
  );
}
