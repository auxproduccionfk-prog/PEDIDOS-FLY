import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Hay Supabase configurado (variables de entorno cargadas). */
export const realModeEnabled = () => !!(URL_ && KEY);
/** El acceso de demostración se apaga con DEMO_MODE=off. */
export const demoModeEnabled = () => process.env.DEMO_MODE !== "off";

/** Cliente de Supabase con la sesión de la persona que está navegando (usa su JWT, así rige RLS). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(URL_!, KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // En Server Components no se pueden escribir cookies; el proxy refresca la sesión.
        }
      },
    },
  });
}
