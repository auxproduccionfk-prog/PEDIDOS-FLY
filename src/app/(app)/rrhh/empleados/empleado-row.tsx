"use client";

import { useTransition } from "react";
import { Pill, useSnackbar } from "@/components/ui";
import { ActionButton } from "@/components/features/action-ui";
import { empleadoAction } from "../actions";

export function EmpleadoRow({
  id,
  name,
  email,
  diet,
  onLeave,
  active,
  me,
}: {
  id: string;
  name: string;
  email: string;
  diet: string;
  onLeave: boolean;
  active: boolean;
  me: boolean;
}) {
  const [pending, start] = useTransition();
  const snack = useSnackbar();
  return (
    <div className="li" style={{ flexWrap: "wrap", gap: 8, opacity: active ? 1 : 0.6 }}>
      <div className="tx">
        <div>
          {name} {!active && <Pill tone="neutral">De baja</Pill>}{" "}
          {onLeave && active && <Pill tone="warn">De licencia</Pill>}
        </div>
        <div className="bs">{email}</div>
      </div>
      <select
        aria-label={`Dieta de ${name}`}
        defaultValue={diet}
        disabled={pending || !active}
        onChange={(e) =>
          start(async () => {
            const r = await empleadoAction(id, { diet: e.target.value });
            snack(r.message ?? "Dieta actualizada.");
          })
        }
      >
        <option value="general">General</option>
        <option value="pathology">Patología</option>
        <option value="gluten_free">Sin gluten</option>
      </select>
      {active && (
        <ActionButton
          action={() => empleadoAction(id, { onLeave: !onLeave })}
          okText={onLeave ? "Volvió de licencia." : "Licencia registrada."}
        >
          {onLeave ? "Volvió de licencia" : "Licencia"}
        </ActionButton>
      )}
      {!me && (
        <ActionButton
          className="btn txt err"
          action={() => empleadoAction(id, { active: !active })}
          confirmText={active ? `¿Dar de baja a ${name}? Ya no va a poder pedir.` : undefined}
          okText={active ? "Baja registrada." : "Reactivado."}
        >
          {active ? "Dar de baja" : "Reactivar"}
        </ActionButton>
      )}
    </div>
  );
}
