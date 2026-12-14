import { ActionForm } from "@/components/features/action-ui";
import { Note } from "@/components/ui";
import { getSettings } from "@/lib/data/repo";
import { configAction } from "../actions";

export const metadata = { title: "Configuración" };

export default async function Page() {
  const s = await getSettings();
  return (
    <div className="card el" style={{ maxWidth: 520 }}>
      <div className="tm" style={{ marginBottom: 8 }}>
        WhatsApp de ayuda
      </div>
      {s.whatsappIsSample && (
        <Note tone="warn">Este número es de ejemplo. Poné el número real de Fly Kitchen.</Note>
      )}
      <ActionForm action={configAction} okText="Configuración guardada.">
        <label className="tf">
          <input
            name="whatsappNumber"
            defaultValue={s.whatsappNumber}
            placeholder="5493510000000"
            aria-label="Número de WhatsApp"
            inputMode="numeric"
          />
        </label>
        <label className="tf">
          <textarea
            name="whatsappMessage"
            rows={2}
            defaultValue={s.whatsappMessage}
            aria-label="Mensaje inicial"
          />
        </label>
        <label className="row" style={{ gap: 8 }}>
          <input type="checkbox" name="whatsappEnabled" defaultChecked={s.whatsappEnabled} />{" "}
          Mostrar el botón de WhatsApp en Ayuda
        </label>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn fl">Guardar</button>
        </div>
      </ActionForm>
    </div>
  );
}
