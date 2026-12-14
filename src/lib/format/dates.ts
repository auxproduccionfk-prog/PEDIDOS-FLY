/** Fechas de la app. Todo se calcula en America/Argentina/Cordoba (UTC-3, sin horario de verano). */

export const TZ = "America/Argentina/Cordoba";
const OFFSET = "-03:00";

export const DAY_NAMES = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;
export const DAY_SHORT = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"] as const;
const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "YYYY-MM-DD" de un instante, en hora de Argentina. */
export function isoDate(d: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  return p; // en-CA => YYYY-MM-DD
}

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = lunes ... 6 = domingo. */
export function weekdayIndex(iso: string): number {
  const d = new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = domingo
  return (d + 6) % 7;
}

/** Lunes de la semana de una fecha. */
export function mondayOf(iso: string): string {
  return addDays(iso, -weekdayIndex(iso));
}

/** Instante de una fecha y hora ("HH:MM") de Argentina. */
export function at(iso: string, hhmm: string): Date {
  return new Date(`${iso}T${hhmm.length === 5 ? hhmm + ":00" : hhmm}${OFFSET}`);
}

export function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

/** "Lunes 14" */
export function dayLabel(iso: string): string {
  return `${DAY_NAMES[weekdayIndex(iso)]} ${parts(iso).d}`;
}

/** "Lun 14" */
export function dayShort(iso: string): string {
  const n = DAY_NAMES[weekdayIndex(iso)].slice(0, 3);
  return `${n} ${parts(iso).d}`;
}

/** "14 de diciembre" */
export function longDate(iso: string): string {
  const { d, m } = parts(iso);
  return `${d} de ${MONTHS[m - 1]}`;
}

/** "Semana del 14 al 20 de diciembre" (o "30 nov al 6 dic" si cruza de mes). */
export function weekLabel(mondayIso: string): string {
  const a = parts(mondayIso);
  const b = parts(addDays(mondayIso, 6));
  if (a.m === b.m) return `Semana del ${a.d} al ${b.d} de ${MONTHS[b.m - 1]}`;
  return `Semana del ${a.d} ${MONTHS[a.m - 1].slice(0, 3)} al ${b.d} ${MONTHS[b.m - 1].slice(0, 3)}`;
}

/** "miércoles 16 a las 11:00" */
export function whenLabel(iso: string, hhmm: string): string {
  return `${DAY_NAMES[weekdayIndex(iso)].toLowerCase()} ${parts(iso).d} a las ${hhmm}`;
}

/** Decimal con coma: 4,5 */
export function decimal(n: number, digits = 1): string {
  return n.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

/** "hoy 9:12", "ayer 15:40", "lun 7 14:05" para fechas recientes. */
export function relative(d: Date, now: Date): string {
  const a = isoDate(d);
  const b = isoDate(now);
  const time = new Intl.DateTimeFormat("es-AR", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  if (a === b) return `hoy ${time}`;
  if (a === addDays(b, -1)) return `ayer ${time}`;
  return `${DAY_SHORT[weekdayIndex(a)]} ${parts(a).d} ${time}`;
}
