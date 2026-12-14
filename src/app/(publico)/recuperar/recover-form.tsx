"use client";

import { useState } from "react";
import { Button, Note, TextField } from "@/components/ui";

/** Modo demostración: no se envía ningún mail. El mensaje es siempre el mismo exista o no la cuenta. */
export function RecoverForm() {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <Note tone="ok" icon="mark_email_read">
        Si el mail existe, te enviamos las instrucciones. (Demostración: todavía no se envían
        mails.)
      </Note>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <TextField label="Mail" name="email" type="email" autoComplete="username" required />
      <Button type="submit" full>
        Enviar enlace
      </Button>
    </form>
  );
}
