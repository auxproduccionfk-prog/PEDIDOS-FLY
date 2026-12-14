import { Note } from "@/components/ui";
import { getAudit } from "@/lib/data/repo-admin";
import { relative } from "@/lib/format/dates";

export const metadata = { title: "Actividad" };

export default async function Page() {
  const log = await getAudit();
  return (
    <>
      <p className="bm">
        Registro de los cambios hechos por RRHH y admins. No se puede editar ni borrar.
      </p>
      {log.length === 0 ? (
        <Note>
          Todavía no hay actividad. Hacé un cambio (por ejemplo editar un menú) y aparece acá.
        </Note>
      ) : (
        <div className="list" style={{ marginTop: 12 }}>
          {log.map((e, i) => (
            <div key={i} className="li">
              <div className="tx">
                <div>{e.detail}</div>
                <div className="bs">
                  {e.actor} · {e.action} · {relative(new Date(e.at), new Date())}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
