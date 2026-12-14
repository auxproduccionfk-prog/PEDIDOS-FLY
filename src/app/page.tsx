import { redirect } from "next/navigation";

// Provisorio: mientras no está el login (fase 3), la portada muestra la maqueta aprobada.
export default function Home() {
  redirect("/maqueta/index.html");
}
