import Link from "next/link";
import { Pill } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/features/action-ui";
import { getDb, todayIso } from "@/lib/data/repo";
import { adminOrders, adminUserOptions } from "@/lib/data/repo-admin";
import { addDays, dayLabel } from "@/lib/format/dates";
import { cancelarPedidoAction, crearPedidoAction } from "../actions";

export const metadata = { title: "Pedidos" };

export default async function Page({ searchParams }: { searchParams: Promise<{ org?: string }> }) {
  const sp = await searchParams;
  const orgs = getDb().orgs;
  const orgId = orgs.some((o) => o.id === sp.org) ? sp.org : undefined;
  const users = await adminUserOptions();
  const rows = await adminOrders({
    orgId,
    from: addDays(todayIso(), -3),
    to: addDays(todayIso(), 10),
  });
  return (
    <>
      <details className="card el" style={{ marginBottom: 16 }}>
        <summary className="tm" style={{ cursor: "pointer" }}>
          Cargar un pedido
        </summary>
        <ActionForm action={crearPedidoAction} okText="Pedido cargado." reset>
          <label className="tf">
            <select name="userId" aria-label="Persona">
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <label className="tf">
            <input
              name="date"
              type="date"
              required
              aria-label="Fecha"
              defaultValue={addDays(todayIso(), 1)}
            />
          </label>
          <label className="tf">
            <select name="main" aria-label="Plato principal (número de opción)">
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Opción {n}
                </option>
              ))}
            </select>
          </label>
          <label className="tf">
            <select name="dessert" aria-label="Postre">
              <option value="0">Sin postre</option>
              <option value="1">Postre 1</option>
              <option value="2">Postre 2</option>
            </select>
          </label>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn fl">Cargar pedido</button>
          </div>
        </ActionForm>
      </details>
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
