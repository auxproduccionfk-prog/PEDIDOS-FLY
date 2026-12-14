import { getSession } from "@/lib/auth/session";
import { getClaimsFor, getUserOrders } from "@/lib/data/repo";

export async function GET() {
  const s = await getSession();
  if (!s) return new Response("No autorizado", { status: 401 });
  const orders = await getUserOrders(s.profile.id, "2000-01-01", "2100-01-01");
  const claims = await getClaimsFor(s.profile.id);
  const body = JSON.stringify({ perfil: s.profile, pedidos: orders, reclamos: claims }, null, 2);
  return new Response(body, {
    headers: {
      "content-type": "application/json",
      "content-disposition": 'attachment; filename="mis-datos.json"',
      "cache-control": "no-store",
    },
  });
}
