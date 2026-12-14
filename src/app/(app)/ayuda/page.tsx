import { Icon } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { getSettings } from "@/lib/data/repo";
import { HELP, whatsappUrl } from "@/lib/help";

export const metadata = { title: "Ayuda" };

const ROLE_NAME = { user: "Usuario", hr: "RRHH", admin: "Admin" } as const;

export default async function Page() {
  const { profile } = await requireUser();
  const settings = await getSettings();
  return (
    <>
      <p className="bm" style={{ margin: "8px 0 16px" }}>
        Guía rápida para el perfil {ROLE_NAME[profile.role]}.
      </p>
      <div className="cards">
        {HELP[profile.role].map((h) => (
          <div className="card el" key={h.title}>
            <div className="row" style={{ gap: 12, marginBottom: 6 }}>
              <span
                className="act-ic"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  display: "grid",
                  placeItems: "center",
                  background: "var(--sec-c)",
                  color: "var(--on-sec-c)",
                }}
              >
                <Icon name={h.icon} />
              </span>
              <span className="tm">{h.title}</span>
            </div>
            <p className="bm" style={{ margin: 0 }}>
              {h.text}
            </p>
          </div>
        ))}
      </div>
      {settings.whatsappEnabled && profile.role !== "admin" && (
        <div className="card fl" style={{ marginTop: 16 }}>
          <div className="row sb">
            <span className="tm">¿Necesitás más ayuda?</span>
            <a
              className="btn ton"
              href={whatsappUrl(settings.whatsappNumber, settings.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="chat" />
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  );
}
