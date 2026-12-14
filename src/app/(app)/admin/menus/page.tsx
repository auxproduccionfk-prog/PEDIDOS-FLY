import Link from "next/link";
import { ActionForm } from "@/components/features/action-ui";
import { WeekNav } from "@/components/features/week-nav";
import { currentMonday, getDb } from "@/lib/data/repo";
import { adminMenuWeek } from "@/lib/data/repo-admin";
import { dayLabel, mondayOf } from "@/lib/format/dates";
import { menuAction } from "../actions";

export const metadata = { title: "Menús" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ semana?: string; org?: string }>;
}) {
  const sp = await searchParams;
  const orgs = getDb().orgs;
  const org = orgs.find((o) => o.id === sp.org) ?? orgs[0];
  const monday =
    sp.semana && /^\d{4}-\d{2}-\d{2}$/.test(sp.semana) ? mondayOf(sp.semana) : currentMonday();
  const week = await adminMenuWeek(org.id, monday);
  return (
    <>
      <p className="bm">
        El menú se edita por organización. Un plato por línea (hasta 5 principales y 2 postres).
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
        {orgs.map((o) => (
          <Link
            key={o.id}
            className={`chip ${o.id === org.id ? "on" : ""}`}
            href={`/admin/menus?org=${o.id}&semana=${monday}`}
          >
            {o.name}
          </Link>
        ))}
      </div>
      <WeekNav base="/admin/menus" monday={monday} extra={`&org=${org.id}`} />
      <div className="cards">
        {week.map(({ date, menu }) => (
          <div className="card el" key={date}>
            <div className="tm" style={{ marginBottom: 8 }}>
              {dayLabel(date)}
              {menu?.isHoliday ? ` · ${menu.holidayName ?? "Feriado"}` : ""}
            </div>
            <ActionForm action={menuAction.bind(null, org.id, date)} okText="Menú guardado.">
              <label className="tf">
                <textarea
                  name="mains"
                  rows={4}
                  defaultValue={(menu?.mains ?? []).join("\n")}
                  placeholder="Platos principales"
                  aria-label={`Principales del ${date}`}
                />
              </label>
              <label className="tf">
                <textarea
                  name="desserts"
                  rows={2}
                  defaultValue={(menu?.desserts ?? []).join("\n")}
                  placeholder="Postres"
                  aria-label={`Postres del ${date}`}
                />
              </label>
              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button className="btn fl">Guardar</button>
              </div>
            </ActionForm>
          </div>
        ))}
      </div>
    </>
  );
}
