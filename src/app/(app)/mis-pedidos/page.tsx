import { Icon, Pill } from "@/components/ui";
import { requireRole } from "@/lib/auth/session";
import Link from "next/link";
import {
  currentMonday,
  getClaimsFor,
  getPastWeeks,
  getUserOrders,
  isServed,
  orderCutoffInfo,
  orderStatus,
} from "@/lib/data/repo";
import { CLAIM_STATUS } from "@/lib/data/types";
import { addDays, dayLabel, relative, weekLabel } from "@/lib/format/dates";
import { ORDER_STATUS_LABEL } from "@/lib/help";
import { cutoffWhen } from "@/lib/rules/texts";
import { OrderRow, type OrderRowData } from "./order-row";

export const metadata = { title: "Mis pedidos" };

export default async function Page() {
  const { profile } = await requireRole("user", "hr");
  const mon = currentMonday();
  const [orders, claims, past] = await Promise.all([
    getUserOrders(profile.id, mon, addDays(mon, 6)),
    getClaimsFor(profile.id),
    getPastWeeks(profile.id),
  ]);
  const nowD = new Date();

  const rows: OrderRowData[] = orders.map((o) => {
    const { org, phase } = orderCutoffInfo(o);
    const status = orderStatus(o);
    const claim = claims.find((c) => c.orderId === o.id);
    const groups = new Map<string, { id: number; who: string; text: string }[]>();
    o.events.forEach((e, i) => {
      const day = relative(new Date(e.at), nowD);
      const label = day.replace(/\s\d{1,2}:\d{2}$/, "");
      const time = day.match(/\d{1,2}:\d{2}$/)?.[0] ?? "";
      const text = `${e.event === "created" ? "Pedido" : e.event === "modified" ? "Modificado" : "Cancelado"} · ${time}${e.detail && e.event !== "created" ? ` · ${e.detail}` : ""}`;
      groups.set(label, [...(groups.get(label) ?? []), { id: i, who: e.actorName, text }]);
    });
    return {
      id: o.id,
      date: o.serviceDate,
      dayLabel: dayLabel(o.serviceDate),
      mainName: o.mainName,
      dessertName: org.hasDessert ? (o.dessertName ?? "No consume") : null,
      statusLabel: ORDER_STATUS_LABEL[status],
      changeUntil: phase === "closed" ? null : cutoffWhen(org, o.serviceDate),
      closed: phase === "closed",
      served: isServed(o),
      claim: claim
        ? { label: CLAIM_STATUS[claim.status], tone: claim.status === "resolved" ? "ok" : "warn" }
        : null,
      tracking: [...groups.entries()].map(([label, entries]) => ({ label, entries })),
      future: status === "in_production" ? [] : ["En producción"],
    };
  });
  const canRepeat = past.length > 0;

  return (
    <>
      <h2 className="tm" style={{ margin: "8px 0" }}>
        {weekLabel(mon)}
      </h2>
      <div className="list">
        {rows.map((r) => (
          <OrderRow key={r.id} o={r} />
        ))}
        {rows.length === 0 && <div className="li">Todavía no pediste nada esta semana.</div>}
      </div>
      <div className="sec-h">
        <h2 className="tm">Semanas anteriores</h2>
      </div>
      <div className="list">
        {past.map((w, i) => (
          <div className="li" key={w.weekStart}>
            <Icon name="history" />
            <div className="tx">
              <div>{weekLabel(w.weekStart)}</div>
              <div className="bs">{w.count} viandas</div>
            </div>
            {i === 0 && canRepeat && w.count > 0 && (
              <Link className="btn ton" href="/pedir?repetir=1">
                <Icon name="replay" />
                Repetir
              </Link>
            )}
            {w.count === 0 && <Pill>Sin pedidos</Pill>}
          </div>
        ))}
      </div>
    </>
  );
}
