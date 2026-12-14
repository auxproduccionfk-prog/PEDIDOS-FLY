import { redirect } from "next/navigation";
import { homeFor } from "@/components/layout/nav-config";
import { getSession } from "@/lib/auth/session";

// La maqueta aprobada sigue disponible en /maqueta/index.html
export default async function Home() {
  const s = await getSession();
  redirect(s ? homeFor(s.profile.role) : "/ingresar");
}
