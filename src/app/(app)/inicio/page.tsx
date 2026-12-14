import Link from "next/link";
import { Icon, Pill } from "@/components/ui";
import { requireRole } from "@/lib/auth/session";
import { currentMonday, getSettings, getWeekView, pendingRatings } from "@/lib/data/repo";
import { dayLabel, weekLabel } from "@/lib/format/dates";
import { cutoffWhen, lateLabel } from "@/lib/rules/texts";
import { stateLabel } from "@/lib/data/view";
import { whatsappUrl } from "@/lib/help";

export const metadata = { title: "Inicio" };

export default async function Page() {
  const { profile, organization: org } = await requireRole("user");
  if (!org) return null;
  const mon = currentMonday();
  const [view, pending, settings] = await Promise.all([
    getWeekView(profile.id, mon),
    pendingRatings(profile.id),
    getSettings(),
  ]);
  const mine = view.filter((v) => v.order);
  const open = view.filter((v) => v.phase === "open" || v.phase === "single");
  const first = open[0];
  const list = open
    .map((v) => dayLabel(v.date))
    .join(", ")
    .replace(/, ([^,]*)$/, " y $1");
  const cutoffMsg = first
    ? `Todavía podés pedir para ${list}. ${
        first.phase === "single"
          ? `Para el ${dayLabel(first.date).toLowerCase()} solo queda ${lateLabel(org)}, hasta las ${org.lateWindow?.until}.`
          : `El pedido del ${dayLabel(first.date).toLowerCase()} se cierra el ${cutoffWhen(org, first.date)}.`
      }`
    : "Ya cerró el horario límite de todos los días de esta semana.";

  return (
    <>
      <h1 className="hl" style={{ margin: "8px 0 4px" }}>
        Hola {profile.fullName.split(" ")[0]}
      </h1>
      <p className="bm">{org.name}</p>
      <div className="sp" />
      <div className="twocol">
        <div>
          <div className="card pc">
            <div className="ll">{weekLabel(mon)}</div>
            <div className="tl" style={{ margin: "6px 0" }}>
              {mine.length} {mine.length === 1 ? "vianda pedida" : "viandas pedidas"}
            </div>
            <p className="bm" style={{ margin: "0 0 16px" }}>
              {cutoffMsg}
            </p>
            <div className="row">
              {open.length ? (
                <>
                  <Link className="btn" href="/pedir">
                    <Icon name="add" />
                    Nuevo pedido
                  </Link>
                  <Link
                    className="btn out"
                    style={{ background: "var(--bg)" }}
                    href="/pedir?repetir=1"
                  >
                    <Icon name="replay" />
                    Repetir semana anterior
                  </Link>
                </>
              ) : (
                <span className="btn" aria-disabled style={{ opacity: 0.38 }}>
                  <Icon name="add" />
                  Nuevo pedido
                </span>
              )}
            </div>
          </div>
          <div className="sec-h">
            <h2 className="tm">Esta semana</h2>
            <Link className="btn txt" href="/mis-pedidos">
              Ver todo
            </Link>
          </div>
          <div className="list">
            {view.map((v) => (
              <div className="li" key={v.date}>
                <Icon name={v.order ? "lunch_dining" : "remove"} />
                <div className="tx">
                  <div>{dayLabel(v.date)}</div>
                  <div className="bs">{v.order ? v.order.mainName : "Sin pedido"}</div>
                </div>
                <Pill
                  tone={v.phase === "closed" ? "neutral" : v.phase === "single" ? "warn" : "ok"}
                >
                  {stateLabel(v.phase)}
                </Pill>
              </div>
            ))}
            {view.length === 0 && (
              <div className="li">Todavía no hay menú publicado para esta semana.</div>
            )}
          </div>
        </div>
        <div>
          <div className="sp hide-c" />
          <div className="cards">
            <Link className="card el act" href="/calificar">
              <span className="ic">
                <Icon name="star" filled />
              </span>
              <span>
                <span className="tm">Calificar</span>
                {pending > 0 && (
                  <>
                    {" "}
                    <span className="pill pri">{pending} pendientes</span>
                  </>
                )}
                <br />
                <span className="bs">Puntuá cada pedido que recibiste.</span>
              </span>
            </Link>
            <Link className="card el act" href="/perfil">
              <span className="ic">
                <Icon name="person" />
              </span>
              <span>
                <span className="tm">Mi perfil</span>
                <br />
                <span className="bs">Tus datos, tu foto y tu contraseña.</span>
              </span>
            </Link>
            {settings.whatsappEnabled && (
              <a
                className="card el act"
                href={whatsappUrl(settings.whatsappNumber, settings.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="ic">
                  <Icon name="chat" />
                </span>
                <span>
                  <span className="tm">Atención por WhatsApp</span>
                  <br />
                  <span className="bs">
                    Consultas sobre tu pedido.{settings.whatsappIsSample && " (Número de ejemplo)"}
                  </span>
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
