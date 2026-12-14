import Link from "next/link";
import { Pill } from "@/components/ui";
import { ActionButton } from "@/components/features/action-ui";
import { getDb, todayIso } from "@/lib/data/repo";
import { adminOrders } from "@/lib/data/repo-admin";
import { addDays, dayLabel } from "@/lib/format/dates";
import { cancelarPedidoAction } from "../actions";

export const metadata = { title: "Pedidos" };

export default async function Page({ searchParams }: { searchParams: Promise<{ org?: string }> }) {
  const sp = await searchParams;
  const orgs = getDb().orgs;
  const orgId = orgs.some((o) => o.id === sp.org) ? sp.org : undefined;
  const rows = await adminOrders({
    orgId,
    from: addDays(todayIso(), -3),
    to: addDays(todayIso(), 10),
  });
  return (
    <>
      <div
        className="chips"
        style={{ margin: "8px 0 16px", display: "flex", gap: 8, flexWrap: "wrap" }}
      >
        <Link className={`chip ${!orgId ? "on" : ""}`} href="/admin/pedidos">
          Todas
        </Link>
        {orgs.map((o) => (
          <Link
            key={o.id}
            className={`chip ${orgId === o.id ? "on" : ""}`}
            href={`/admin/pedidos?org=${o.id}`}
          >
            {o.name}
          </Link>
        ))}
      </div>
      <p className="bs">
        Mostrando {rows.length} pedidos de los próximos 10 días y los últimos 3. Podés sacar
        cualquier pedido.
      </p>
      <div className="list">
        {rows.map(({ order: o, userName, orgName }) => (
          <div
            key={o.id}
            className="li"
            style={{ flexWrap: "wrap", gap: 8, opacity: o.cancelledAt ? 0.55 : 1 }}
          >
            <div className="tx">
              <div>
                {userName} · {dayLabel(o.serviceDate)}
              </div>
              <div className="bs">
                {orgName} · {o.mainName}
                {o.dessertName ? ` · ${o.dessertName}` : ""}
              </div>
            </div>
            {o.cancelledAt ? (
              <Pill tone="neutral">Cancelado</Pill>
            ) : (
              <ActionButton
                className="btn txt err"
                action={cancelarPedidoAction.bind(null, o.id)}
                confirmText={`¿Sacar el pedido de ${userName} del ${o.serviceDate}?`}
                okText="Pedido sacado."
              >
                Sacar
              </ActionButton>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
