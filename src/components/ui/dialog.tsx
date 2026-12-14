"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

/**
 * Diálogo M3 (Radix). Con `blocking` no se cierra con Esc ni tocando afuera
 * (ej. aceptar términos en el primer ingreso).
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  actions,
  blocking,
}: {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  blocking?: boolean;
}) {
  return (
    <RadixDialog.Root open={open} onOpenChange={blocking ? undefined : onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="scrim">
          <RadixDialog.Content
            className="dlg"
            aria-describedby={undefined}
            onEscapeKeyDown={blocking ? (e) => e.preventDefault() : undefined}
            onPointerDownOutside={blocking ? (e) => e.preventDefault() : undefined}
            onInteractOutside={blocking ? (e) => e.preventDefault() : undefined}
          >
            <RadixDialog.Title asChild>
              <h2>{title}</h2>
            </RadixDialog.Title>
            {children}
            {actions && <div className="acts">{actions}</div>}
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
