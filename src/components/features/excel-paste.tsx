"use client";

import { useState } from "react";
import { Icon, Note } from "@/components/ui";

/** Demostración: valida filas pegadas "mail; fecha; principal" y muestra el resultado, sin guardar. */
export function ExcelPaste() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<{ ok: number; errors: string[] } | null>(null);
  function check() {
    const errors: string[] = [];
    let ok = 0;
    text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((l, i) => {
        const [mail, fecha, principal] = l.split(/[;\t,]/).map((x) => x.trim());
        if (!mail || !/^\S+@\S+\.\S+$/.test(mail))
          errors.push(`Fila ${i + 1}: el mail no es válido.`);
        else if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha))
          errors.push(`Fila ${i + 1}: la fecha debe ser AAAA-MM-DD.`);
        else if (!principal) errors.push(`Fila ${i + 1}: falta el plato principal.`);
        else ok++;
      });
    setRes({ ok, errors });
  }
  return (
    <div className="card el" style={{ display: "grid", gap: 12 }}>
      <p className="bm" style={{ margin: 0 }}>
        Pegá una fila por pedido con este orden: <b>mail; fecha (AAAA-MM-DD); plato principal</b>.
      </p>
      <label className="tf">
        <textarea
          aria-label="Filas a cargar"
          rows={6}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setRes(null);
          }}
          placeholder="laura@empresa.com; 2026-12-16; Strudel de espinaca"
        />
      </label>
      <div className="row">
        <button className="btn fl" disabled={!text.trim()} onClick={check}>
          <Icon name="fact_check" />
          Revisar
        </button>
      </div>
      {res && (
        <>
          <Note tone={res.errors.length ? "warn" : "ok"}>
            {res.ok} filas correctas y {res.errors.length} con errores.
            {res.ok > 0 && " En el modo demostración no se guarda nada."}
          </Note>
          {res.errors.length > 0 && (
            <ul className="bm" style={{ margin: 0 }}>
              {res.errors.slice(0, 20).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
