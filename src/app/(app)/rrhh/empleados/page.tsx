import { Note } from "@/components/ui";
import { requireRole } from "@/lib/auth/session";
import { getSettings, currentMonday } from "@/lib/data/repo";
import { hrWeek } from "@/lib/data/repo-admin";
import { whatsappUrl } from "@/lib/help";
import { EmpleadoRow } from "./empleado-row";

export const metadata = { title: "Empleados" };

export default async function Page() {
  const { profile } = await requireRole("hr");
  const w = await hrWeek(profile.id, currentMonday());
  const settings = await getSettings();
  if (!w) return <Note tone="warn">Tu usuario no tiene organización asignada.</Note>;
  return (
    <>
      <Note>
        Las altas de usuarios las hace Fly Kitchen.{" "}
        {settings.whatsappEnabled && (
          <a
            href={whatsappUrl(settings.whatsappNumber, settings.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escribinos por WhatsApp
          </a>
        )}{" "}
        para sumar a alguien. Desde acá podés dar de baja, marcar licencia y cambiar la dieta.
      </Note>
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
