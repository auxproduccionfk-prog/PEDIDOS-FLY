import { CrearClaveForm } from "./form";

export const metadata = { title: "Creá tu contraseña" };

export default function Page() {
  return (
    <CrearClaveForm
      url={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}
      anon={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""}
    />
  );
}
