import { Kpi, Kpis, Pill } from "@/components/ui";
import { WeekNav } from "@/components/features/week-nav";
import { requireRole } from "@/lib/auth/session";
import { currentMonday } from "@/lib/data/repo";
import { hrWeek } from "@/lib/data/repo-admin";
import { dayShort, mondayOf } from "@/lib/format/dates";

export const metadata = { title: "Pedidos de mi equipo" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string }>;
}) {
  const { profile } = await requireRole("hr");
  const sp = await searchParams;
  const monday =
    sp.semana && /^\d{4}-\d{2}-\d{2}$/.test(sp.semana) ? mondayOf(sp.semana) : currentMonday();
  const w = await hrWeek(profile.id, monday);
  if (!w) return <p className="bm">Tu usuario no tiene organización asignada.</p>;
  const active = w.rows.filter((r) => r.p.active);
  const total = w.rows.reduce((s, r) => s + r.cells.filter(Boolean).length, 0);
  const without = active.filter((r) => !r.p.onLeave && r.cells.every((c) => !c)).length;
  return (
    <>
      <WeekNav base="/rrhh/pedidos" monday={monday} />
      <Kpis>
        <Kpi value={active.length} label="Empleados activos" />
        <Kpi value={total} label="Viandas pedidas" />
        <Kpi value={without} label="Sin pedido en la semana" />
      </Kpis>
      <div className="scroll" style={{ marginTop: 16 }}>
        <table>
          <caption className="hide">Pedidos de la semana por empleado</caption>
          <thead>
            <tr>
              <th scope="col">Empleado</th>
              {w.days.map((d) => (
                <th key={d} scope="col">
                  {dayShort(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {w.rows.map(({ p, cells }) => (
              <tr key={p.id} style={{ opacity: p.active ? 1 : 0.5 }}>
                <th scope="row">
                  {p.fullName} {p.onLeave && <Pill tone="warn">Licencia</Pill>}{" "}
                  {!p.active && <Pill tone="neutral">Baja</Pill>}
                </th>
                {cells.map((o, i) => (
                  <td
                    key={i}
                    title={
                      o ? `${o.mainName}${o.dessertName ? ` · ${o.dessertName}` : ""}` : undefined
                    }
                  >
                    {o ? (
                      <span className="bs">
                        {o.mainName.length > 28 ? `${o.mainName.slice(0, 27)}…` : o.mainName}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
