import { Pill } from "@/components/ui";
import { ActionForm } from "@/components/features/action-ui";
import { adminClaims } from "@/lib/data/repo-admin";
import { CLAIM_REASONS, CLAIM_STATUS } from "@/lib/data/types";
import { dayLabel } from "@/lib/format/dates";
import { reclamoAction } from "../actions";

export const metadata = { title: "Reclamos" };

export default async function Page() {
  const items = await adminClaims();
  if (!items.length) return <p className="bm">No hay reclamos.</p>;
  return (
    <div className="cards">
      {items.map(({ claim: c, userName, orgName, order }) => (
        <div className="card el" key={c.id}>
          <div className="row sb">
            <span className="tm">{userName}</span>
            <Pill tone={c.status === "resolved" ? "ok" : "warn"}>{CLAIM_STATUS[c.status]}</Pill>
          </div>
          <div className="bs">
            {orgName}
            {order ? ` · ${dayLabel(order.serviceDate)} · ${order.mainName}` : ""}
          </div>
          <p className="bm">
            <b>{CLAIM_REASONS[c.reason]}.</b> {c.description}
          </p>
          <ActionForm action={reclamoAction.bind(null, c.id)} okText="Reclamo actualizado.">
            <label className="tf">
              <select name="status" defaultValue={c.status} aria-label="Estado">
                <option value="open">Abierto</option>
                <option value="in_progress">En curso</option>
                <option value="resolved">Resuelto</option>
              </select>
            </label>
            <label className="tf">
              <textarea
                name="response"
                rows={2}
                defaultValue={c.response ?? ""}
                placeholder="Respuesta para la persona"
                aria-label="Respuesta"
              />
            </label>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button className="btn fl">Guardar</button>
            </div>
          </ActionForm>
        </div>
      ))}
    </div>
  );
}
