import { Bar, Kpi, Kpis, Note } from "@/components/ui";
import { WeekNav } from "@/components/features/week-nav";
import { requireRole } from "@/lib/auth/session";
import { currentMonday } from "@/lib/data/repo";
import { hrWeek } from "@/lib/data/repo-admin";
import { dayLabel, mondayOf } from "@/lib/format/dates";

export const metadata = { title: "Reportes" };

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
  if (!w) return <Note tone="warn">Tu usuario no tiene organización asignada.</Note>;
  const per = w.days.map((d, i) => ({ d, n: w.rows.filter((r) => r.cells[i]).length }));
  const max = Math.max(1, ...per.map((x) => x.n));
  const total = per.reduce((s, x) => s + x.n, 0);
  const dessert = w.rows.flatMap((r) => r.cells).filter((o) => o?.dessertName).length;
  return (
    <>
      <WeekNav base="/rrhh/reportes" monday={monday} />
      <Kpis>
        <Kpi value={total} label="Viandas de la semana" />
        <Kpi value={dessert} label="Postres" />
      </Kpis>
      <div className="card el" style={{ marginTop: 16, display: "grid", gap: 12 }}>
        <div className="tm">Viandas por día</div>
        {per.map((x) => (
          <div key={x.d}>
            <div className="row sb bs">
              <span>{dayLabel(x.d)}</span>
              <span>{x.n}</span>
            </div>
            <Bar value={(x.n / max) * 100} label={`${dayLabel(x.d)}: ${x.n} viandas`} />
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <a className="btn ton" href={`/api/csv?tipo=rrhh&semana=${monday}`} download>
          Descargar CSV
        </a>
      </div>
    </>
  );
}
