"use client";

import { useState, useTransition } from "react";
import { Button, Checkbox, Dialog } from "@/components/ui";
import { TermsText } from "@/components/features/terms-text";
import { acceptTermsAction, logoutAction } from "./actions";

/** Diálogo bloqueante del primer ingreso: sin aceptar no se puede usar la app. */
export function TermsGate({ needed }: { needed: boolean }) {
  const [open, setOpen] = useState(needed);
  const [checked, setChecked] = useState(false);
  const [pending, start] = useTransition();
  return (
    <Dialog
      open={open}
      title="Antes de empezar"
      blocking
      actions={
        <>
          <Button variant="text" onClick={() => start(() => logoutAction())}>
            Salir
          </Button>
          <Button
            disabled={!checked || pending}
            onClick={() =>
              start(async () => {
                await acceptTermsAction();
                setOpen(false);
              })
            }
          >
            Aceptar
          </Button>
        </>
      }
    >
      <TermsText />
      <div style={{ marginTop: 12 }}>
        <Checkbox
          label="Leí y acepto los términos y la política de privacidad"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
      </div>
    </Dialog>
  );
}
