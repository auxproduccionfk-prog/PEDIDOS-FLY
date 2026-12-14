import type { ReactNode } from "react";
import { Avatar } from "./surfaces";

export type TimelineEntry = {
  id: string | number;
  who: string;
  text: ReactNode;
  avatarSrc?: string | null;
};
export type TimelineDay = { label: string; entries: TimelineEntry[] };

/** Línea de tiempo agrupada por día (Actividad y Seguimiento del pedido). */
export function Timeline({ days }: { days: TimelineDay[] }) {
  return (
    <div className="tl-wrap">
      {days.map((d) => (
        <div key={d.label}>
          <div className="tl-day">{d.label}</div>
          {d.entries.map((e) => (
            <div className="tl-it" key={e.id}>
              <div className="who">
                <Avatar name={e.who} src={e.avatarSrc} size={24} />
                {e.who}
              </div>
              <p>{e.text}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
