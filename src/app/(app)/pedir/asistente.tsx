"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Note, RadioList, Stepper, useSnackbar, type Step } from "@/components/ui";
import type { AssistantDay } from "@/lib/data/view";
import { finalizarAction } from "./actions";

type Draft = Record<string, { main: string; dessert: string }>;

export function Asistente({
  days,
  weekTitle,
  userName,
  userEmail,
  hasDessert,
  cutoffNote,
  initialStep,
  notice,
}: {
  days: AssistantDay[];
  weekTitle: string;
  userName: string;
  userEmail: string;
  hasDessert: boolean;
  cutoffNote: string;
  initialStep: number;
  notice?: string;
}) {
  const router = useRouter();
  const snack = useSnackbar();
  const [step, setStep] = useState(initialStep);
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Draft>(() =>
    Object.fromEntries(
      days.map((d) => [d.date, { main: d.currentMain, dessert: d.currentDessert }]),
    ),
  );
  const last = step >= days.length;
  const day = days[step];
  const labelOf = (d: AssistantDay, value: string, list: "mains" | "desserts") =>
    d[list].find((o) => o.value === value)?.label ?? "—";

  const steps: Step[] = [
    ...days.map((d) => ({
      id: d.date,
      title: d.short,
      subtitle: d.stateLabel,
      done: draft[d.date].main !== "none",
      off: d.phase === "closed",
    })),
    { id: "confirmar", title: "Confirmar", subtitle: "Resumen" },
  ];

  function finish() {
    start(async () => {
      const payload = days.map((d) => ({
        date: d.date,
        main: draft[d.date].main,
        dessert: draft[d.date].dessert,
      }));
      const res = await finalizarAction(payload);
      if (res.ok) {
        snack(
          res.saved
            ? `Pedido guardado. Te enviaremos el resumen a ${userEmail}.`
            : "No había cambios para guardar.",
        );
        router.push("/mis-pedidos");
        return;
      }
      const map: Record<string, string> = {};
      res.errors.forEach((e) => (map[e.date || "general"] = e.message));
      setErrors(map);
      const first = days.findIndex((d) => map[d.date]);
      if (first >= 0) setStep(first);
      snack(Object.values(map)[0] ?? "No pudimos guardar tu pedido.");
    });
  }

  if (days.length === 0)
    return (
      <Note tone="warn" icon="event_busy">
        No hay días con servicio publicados para esta semana.
      </Note>
    );

  return (
    <>
      <p className="bm" style={{ margin: "8px 0" }}>
        {weekTitle} · {userName}
      </p>
      {notice && (
        <div style={{ marginBottom: 8 }}>
          <Note tone="ok" icon="replay">
            {notice}
          </Note>
        </div>
      )}
      <Stepper
        steps={steps}
        current={last ? "confirmar" : day.date}
        onSelect={(id) =>
          setStep(id === "confirmar" ? days.length : days.findIndex((d) => d.date === id))
        }
      />

      {errors.general && <Note tone="err">{errors.general}</Note>}

      {last ? (
        <>
          <h2 className="tl" style={{ margin: "8px 0 12px" }}>
            Revisá tu pedido
          </h2>
          <div className="scroll">
            <table className="stack">
              <thead>
                <tr>
                  <th>Día</th>
                  <th>Principal</th>
                  {hasDessert && <th>Postre</th>}
                </tr>
              </thead>
              <tbody>
                {days.map((d) => {
                  const x = draft[d.date];
                  return (
                    <tr key={d.date}>
                      <td>
                        {d.short}
                        {d.phase === "closed" && (
                          <>
                            {" "}
                            <span className="pill">Cerrado</span>
                          </>
                        )}
                      </td>
                      <td>{x.main === "none" ? "Sin pedido" : labelOf(d, x.main, "mains")}</td>
                      {hasDessert && (
                        <td>
                          {x.main === "none"
                            ? "—"
                            : x.dessert === "none"
                              ? "No consume"
                              : labelOf(d, x.dessert, "desserts")}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="sp" />
          <Note tone="warn" icon="schedule">
            {cutoffNote}
          </Note>
          {Object.entries(errors)
            .filter(([k]) => k !== "general")
            .map(([k, m]) => (
              <div key={k} style={{ marginTop: 8 }}>
                <Note tone="err">
                  {days.find((d) => d.date === k)?.short}: {m}
                </Note>
              </div>
            ))}
          <p className="bm">Te enviaremos tus pedidos a {userEmail}.</p>
        </>
      ) : (
        <>
          {day.closedMessage ? (
            <>
              <h2 className="tl" style={{ margin: "8px 0 12px" }}>
                {day.heading}
              </h2>
              <Note tone="err" icon="lock_clock">
                {day.closedMessage}
              </Note>
            </>
          ) : (
            <>
              <div className="row sb" style={{ margin: "8px 0" }}>
                <h2 className="tl">{day.heading}</h2>
                {day.pill && <span className={`pill ${day.pill.tone}`}>{day.pill.text}</span>}
              </div>
              {day.singleNotice && (
                <Note tone="warn" icon={day.singleNotice.icon}>
                  <span dangerouslySetInnerHTML={{ __html: day.singleNotice.html }} />
                </Note>
              )}
              {day.lateHint && (
                <p className="bs" style={{ margin: "0 0 4px" }}>
                  {day.lateHint}
                </p>
              )}
              {errors[day.date] && <Note tone="err">{errors[day.date]}</Note>}
              <h3 className="tm" style={{ margin: "12px 0 8px" }}>
                Principal
              </h3>
              <RadioList
                name={`main-${day.date}`}
                legend={`Principal del ${day.short}`}
                value={draft[day.date].main}
                options={day.mains}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    [day.date]: {
                      main: v,
                      dessert: v === "none" || v === "surprise" ? "none" : p[day.date].dessert,
                    },
                  }))
                }
              />
              {hasDessert &&
                draft[day.date].main !== "none" &&
                draft[day.date].main !== "surprise" && (
                  <>
                    <h3 className="tm" style={{ margin: "20px 0 8px" }}>
                      Postre
                    </h3>
                    <RadioList
                      name={`dessert-${day.date}`}
                      legend={`Postre del ${day.short}`}
                      value={draft[day.date].dessert}
                      options={day.desserts}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, [day.date]: { ...p[day.date], dessert: v } }))
                      }
                    />
                  </>
                )}
            </>
          )}
        </>
      )}

      <div className="row sb" style={{ marginTop: 20 }}>
        <Button
          variant="outlined"
          style={step ? undefined : { visibility: "hidden" }}
          onClick={() => setStep(Math.max(0, step - 1))}
        >
          Anterior
        </Button>
        {last ? (
          <Button icon="check" onClick={finish} disabled={pending}>
            {pending ? "Guardando…" : "Finalizar pedido"}
          </Button>
        ) : (
          <Button onClick={() => setStep(step + 1)}>Siguiente</Button>
        )}
      </div>
    </>
  );
}
