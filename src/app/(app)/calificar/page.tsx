import { requireRole } from "@/lib/auth/session";
import { getServedOrders } from "@/lib/data/repo";
import { dayLabel } from "@/lib/format/dates";
import { RateCard } from "./rate-card";

export const metadata = { title: "Calificar" };

export default async function Page() {
  const { profile } = await requireRole("user", "hr");
  const items = await getServedOrders(profile.id);
  return (
    <>
      <p className="bm" style={{ margin: "8px 0 16px" }}>
        Calificá cada pedido. Tu opinión llega directo a la cocina.
      </p>
      {items.length === 0 ? (
        <div className="note">Todavía no tenés pedidos para calificar.</div>
      ) : (
        <div className="cards">
          {items.map(({ order, rating }) => (
            <RateCard
              key={order.id}
              d={{
                id: order.id,
                title: dayLabel(order.serviceDate),
                detail: [order.mainName, order.dessertName].filter(Boolean).join(" · "),
                rating: rating ? { stars: rating.stars, comment: rating.comment } : null,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
