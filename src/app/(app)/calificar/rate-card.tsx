"use client";

import { useState, useTransition } from "react";
import { Icon, Stars, StarsInput, useSnackbar } from "@/components/ui";
import { calificarAction } from "./actions";

export type RateCardData = {
  id: string;
  title: string;
  detail: string;
  rating: { stars: number; comment: string | null } | null;
};

export function RateCard({ d }: { d: RateCardData }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [pending, start] = useTransition();
  const snack = useSnackbar();

  if (d.rating) {
    return (
      <div className="card el">
        <div className="tm">{d.title}</div>
        <div className="bm" style={{ color: "var(--on-sv)" }}>
          {d.detail}
        </div>
        <div style={{ marginTop: 8 }}>
          <Stars value={d.rating.stars} />
        </div>
        {d.rating.comment && (
          <p className="bm" style={{ margin: "8px 0 0" }}>
            {d.rating.comment}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="card el">
      <div className="tm">{d.title}</div>
      <div className="bm" style={{ color: "var(--on-sv)", marginBottom: 8 }}>
        {d.detail}
      </div>
      <StarsInput value={stars} onChange={setStars} disabled={pending} />
      <label className="tf" style={{ marginTop: 12 }}>
        <textarea
          aria-label="Comentario (opcional)"
          placeholder="Comentario (opcional)"
          maxLength={500}
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      <div className="row" style={{ justifyContent: "flex-end", marginTop: 12 }}>
        <button
          className="btn fl"
          disabled={pending || stars === 0}
          onClick={() =>
            start(async () => {
              const r = await calificarAction({ orderId: d.id, stars, comment });
              snack(
                r.ok
                  ? "¡Gracias! Tu calificación llegó a la cocina."
                  : (r.message ?? "No se pudo guardar."),
              );
            })
          }
        >
          <Icon name="send" />
          Enviar
        </button>
      </div>
    </div>
  );
}
