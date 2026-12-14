"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Button,
  Dialog,
  Icon,
  Pill,
  Select,
  TextArea,
  Timeline,
  useSnackbar,
} from "@/components/ui";
import { CLAIM_REASONS } from "@/lib/data/types";
import { cancelarAction, reportarAction } from "./actions";

export type OrderRowData = {
  id: string;
  date: string;
  dayLabel: string;
  mainName: string;
  dessertName: string | null;
  statusLabel: string;
  changeUntil: string | null; // "miércoles 16 a las 11:00" si todavía se puede cambiar
  closed: boolean;
  served: boolean;
  claim: { label: string; tone: "ok" | "warn" } | null;
  tracking: { label: string; entries: { id: number; who: string; text: string }[] }[];
  future: string[]; // pasos que faltan (ej. "En producción")
};

export function OrderRow({ o }: { o: OrderRowData }) {
  const router = useRouter();
  const snack = useSnackbar();
  const [dlg, setDlg] = useState<null | "trace" | "cancel" | "claim">(null);
  const [reason, setReason] = useState("late");
  const [text, setText] = useState("");
  const [pending, start] = useTransition();

  function run(fn: () => Promise<{ ok: boolean; message?: string }>, okMsg: string) {
    start(async () => {
      const res = await fn();
      snack(res.ok ? okMsg : (res.message ?? "No se pudo completar."));
      if (res.ok) {
        setDlg(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="li" style={{ flexWrap: "wrap" }}>
      <div className="tx" style={{ minWidth: 200 }}>
        <div>
          {o.dayLabel} · {o.mainName}
        </div>
        <div className="bs">
          {o.dessertName ? `Postre: ${o.dessertName} · ` : ""}
          {o.statusLabel}
          {o.changeUntil ? ` · se puede cambiar hasta el ${o.changeUntil}` : ""}
        </div>
        {o.claim && (
          <div style={{ marginTop: 4 }}>
            <Pill tone={o.claim.tone}>Reclamo: {o.claim.label}</Pill>
          </div>
        )}
      </div>
      <div className="row" style={{ flex: "1 1 auto", justifyContent: "flex-end", gap: 0 }}>
        <Button variant="text" icon="timeline" onClick={() => setDlg("trace")}>
          Seguimiento
        </Button>
        {!o.closed && (
          <>
            <Link className="btn txt" href={`/pedir?dia=${o.date}`}>
              Modificar
            </Link>
            <Button variant="text" style={{ color: "var(--err)" }} onClick={() => setDlg("cancel")}>
              Cancelar
            </Button>
          </>
        )}
        {o.served && !o.claim && (
          <Button variant="text" icon="report" onClick={() => setDlg("claim")}>
            Reportar problema
          </Button>
        )}
      </div>

      <Dialog
        open={dlg === "trace"}
        onOpenChange={(v) => !v && setDlg(null)}
        title="Seguimiento del pedido"
        actions={
          <Button variant="text" onClick={() => setDlg(null)}>
            Cerrar
          </Button>
        }
      >
        <p className="bm">
          {o.dayLabel} · {o.mainName}
        </p>
        <Timeline days={o.tracking} />
        {o.future.length > 0 && (
          <p className="bs" style={{ marginTop: 8 }}>
            <Icon name="schedule" size={16} /> Próximo paso: {o.future.join(", ")}
          </p>
        )}
      </Dialog>

      <Dialog
        open={dlg === "cancel"}
        onOpenChange={(v) => !v && setDlg(null)}
        title="¿Cancelar el pedido?"
        actions={
          <>
            <Button variant="text" onClick={() => setDlg(null)}>
              Volver
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => run(() => cancelarAction(o.id), "Pedido cancelado")}
            >
              Cancelar pedido
            </Button>
          </>
        }
      >
        <p className="bm">
          Vas a cancelar {o.mainName} del {o.dayLabel}.
        </p>
      </Dialog>

      <Dialog
        open={dlg === "claim"}
        onOpenChange={(v) => !v && setDlg(null)}
        title="Reportar un problema"
        actions={
          <>
            <Button variant="text" onClick={() => setDlg(null)}>
              Cancelar
            </Button>
            <Button
              disabled={pending}
              onClick={() =>
                run(
                  () => reportarAction({ orderId: o.id, reason, description: text }),
                  "Reclamo enviado. Te avisamos cuando se resuelva.",
                )
              }
            >
              Enviar
            </Button>
          </>
        }
      >
        <p className="bm">
          {o.dayLabel} · {o.mainName}
        </p>
        <Select label="Motivo" value={reason} onChange={(e) => setReason(e.target.value)}>
          {Object.entries(CLAIM_REASONS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <TextArea
          label="Contanos qué pasó (opcional)"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
