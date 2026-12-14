import Link from "next/link";
import { Icon } from "@/components/ui";
import { addDays, weekLabel } from "@/lib/format/dates";

export function WeekNav({
  base,
  monday,
  extra = "",
}: {
  base: string;
  monday: string;
  extra?: string;
}) {
  const href = (w: string) => `${base}?semana=${w}${extra}`;
  return (
    <div className="row" style={{ gap: 8, margin: "8px 0 16px", alignItems: "center" }}>
      <Link className="btn ton" href={href(addDays(monday, -7))} aria-label="Semana anterior">
        <Icon name="chevron_left" />
      </Link>
      <span className="tm">{weekLabel(monday)}</span>
      <Link className="btn ton" href={href(addDays(monday, 7))} aria-label="Semana siguiente">
        <Icon name="chevron_right" />
      </Link>
    </div>
  );
}
