import { Bar, Kpi, Kpis, Stars } from "@/components/ui";
import { WeekNav } from "@/components/features/week-nav";
import Link from "next/link";
import { currentMonday, getDb } from "@/lib/data/repo";
import { adminStats } from "@/lib/data/repo-admin";
import { dayLabel, decimal, mondayOf, relative } from "@/lib/format/dates";

export const metadata = { title: "Reportes" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string; org?: string }>;
}) {
  const sp = await searchParams;
  const monday =
    sp.semana && /^\d{4}-\d{2}-\d{2}$/.test(sp.semana) ? mondayOf(sp.semana) : currentMonday();
  const orgs = getDb().orgs;
  const orgId = orgs.some((o) => o.id === sp.org) ? sp.org : undefined;
  const st = await adminStats(monday, orgId);
  const maxDay = Math.max(1, ...st.byDay.map((x) => x.count));
  const maxOrg = Math.max(1, ...st.byOrg.map((x) => x.count));
  return (
    <>
      <WeekNav base="/admin/reportes" monday={monday} extra={orgId ? `&org=${orgId}` : ""} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <Link className={`chip ${!orgId ? "on" : ""}`} href={`/admin/reportes?semana=${monday}`}>
          Todas
        </Link>
        {orgs.map((o) => (
          <Link
            key={o.id}
            className={`chip ${orgId === o.id ? "on" : ""}`}
            href={`/admin/reportes?semana=${monday}&org=${o.id}`}
          >
            {o.name}
          </Link>
        ))}
      </div>
      <Kpis>
        <Kpi value={st.total} label="Viandas de la semana" />
        <Kpi
          value={st.ratings ? decimal(st.avg) : "—"}
          label={`Calificación promedio (${st.ratings})`}
        />
        <Kpi value={st.openClaims} label="Reclamos abiertos" />
        <Kpi value={st.pendingRatings} label="Pedidos sin calificar" />
      </Kpis>
      <div className="cards" style={{ marginTop: 16 }}>
        <div className="card el" style={{ display: "grid", gap: 10, alignContent: "start" }}>
          <div className="tm">Por día</div>
          {st.byDay.map((x) => (
            <div key={x.date}>
              <div className="row sb bs">
                <span>{dayLabel(x.date)}</span>
                <span>{x.count}</span>
              </div>
              <Bar value={(x.count / maxDay) * 100} label={`${dayLabel(x.date)}: ${x.count}`} />
            </div>
          ))}
        </div>
        <div className="card el" style={{ display: "grid", gap: 10, alignContent: "start" }}>
          <div className="tm">Por organización</div>
          {st.byOrg.map((x) => (
            <div key={x.name}>
              <div className="row sb bs">
                <span>{x.name}</span>
                <span>{x.count}</span>
              </div>
              <Bar value={(x.count / maxOrg) * 100} label={`${x.name}: ${x.count}`} />
            </div>
          ))}
        </div>
        <div className="card el" style={{ display: "grid", gap: 8, alignContent: "start" }}>
          <div className="tm">Platos más pedidos</div>
          {st.top.length === 0 && <p className="bm">Sin pedidos esta semana.</p>}
          {st.top.map(([n, c]) => (
            <div key={n} className="row sb bm">
              <span>{n}</span>
              <b>{c}</b>
            </div>
          ))}
        </div>
        <div className="card el" style={{ display: "grid", gap: 8, alignContent: "start" }}>
          <div className="tm">Últimas calificaciones</div>
          {st.lastRatings.map((r) => (
            <div key={r.orderId}>
              <div className="bm">
                {r.userName} · {r.mainName}
              </div>
              <Stars value={r.stars} />
              {r.comment && <div className="bs">{r.comment}</div>}
              <div className="bs" style={{ color: "var(--on-sv)" }}>
                {relative(new Date(r.at), new Date())}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <a className="btn ton" href={`/api/csv?semana=${monday}`} download>
          Descargar pedidos (CSV)
        </a>
      </div>
    </>
  );
}
