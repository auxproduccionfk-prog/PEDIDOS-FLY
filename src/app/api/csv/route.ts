import { getSession } from "@/lib/auth/session";
import { currentMonday } from "@/lib/data/repo";
import { adminOrders, hrWeek } from "@/lib/data/repo-admin";
import { addDays, mondayOf } from "@/lib/format/dates";

const esc = (v: string) =>
  /[",;\n]/.test(v) || /^[=+\-@]/.test(v)
    ? `"${(/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"`
    : v;

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || s.profile.role === "user") return new Response("No autorizado", { status: 403 });
  const url = new URL(req.url);
  const sem = url.searchParams.get("semana");
  const monday = sem && /^\d{4}-\d{2}-\d{2}$/.test(sem) ? mondayOf(sem) : currentMonday();
  const lines: string[][] = [["Fecha", "Organización", "Empleado", "Principal", "Postre"]];
  if (s.profile.role === "hr") {
    const w = await hrWeek(s.profile.id, monday);
    w?.rows.forEach((r) =>
      r.cells.forEach(
        (o) =>
          o &&
          lines.push([o.serviceDate, w.org.name, r.p.fullName, o.mainName, o.dessertName ?? ""]),
      ),
    );
  } else {
    (await adminOrders({ from: monday, to: addDays(monday, 6) })).forEach(
      ({ order: o, userName, orgName }) =>
        !o.cancelledAt &&
        lines.push([o.serviceDate, orgName, userName, o.mainName, o.dessertName ?? ""]),
    );
  }
  const body = "﻿" + lines.map((l) => l.map(esc).join(";")).join("\r\n");
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="pedidos-${monday}.csv"`,
      "cache-control": "no-store",
    },
  });
}
