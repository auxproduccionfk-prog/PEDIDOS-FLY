import { Pill } from "@/components/ui";
import { ActionButton } from "@/components/features/action-ui";
import { adminOrgs } from "@/lib/data/repo-admin";
import { cutoffNote } from "@/lib/rules/texts";
import { orgAction } from "../actions";

export const metadata = { title: "Organizaciones" };

export default async function Page() {
  const items = await adminOrgs();
  return (
    <div className="list">
      {items.map(({ org, users }) => (
        <div key={org.id} className="li" style={{ flexWrap: "wrap", gap: 8 }}>
          <div className="tx">
            <div>
              {org.name} {!org.active && <Pill tone="neutral">Inactiva</Pill>}
            </div>
            <div className="bs">
              {users} usuarios activos · {org.hasDessert ? "con postre" : "sin postre"} ·{" "}
              {org.weeklyLimit ? `límite ${org.weeklyLimit} por semana` : "sin límite"}
            </div>
            <div className="bs">{cutoffNote(org)}</div>
          </div>
          <ActionButton action={orgAction.bind(null, org.id, { hasDessert: !org.hasDessert })}>
            {org.hasDessert ? "Quitar postre" : "Sumar postre"}
          </ActionButton>
          <ActionButton
            className="btn txt err"
            action={orgAction.bind(null, org.id, { active: !org.active })}
            confirmText={
              org.active ? `¿Desactivar ${org.name}? Sus usuarios no van a poder pedir.` : undefined
            }
          >
            {org.active ? "Desactivar" : "Activar"}
          </ActionButton>
        </div>
      ))}
    </div>
  );
}
