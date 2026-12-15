export function pad(n: number): string { return String(n).padStart(2, "0"); }
export function toISO(d: Date): string { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function fromISO(s: string): Date { const [y, m, d] = s.split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); }
export function addDays(d: Date, n: number): Date { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function startOfWeek(d: Date): Date { const day = (d.getDay() + 6) % 7; return addDays(d, -day); }
export function startOfMonth(d: Date): Date { return new Date(d.getFullYear(), d.getMonth(), 1); }
export function endOfMonth(d: Date): Date { return new Date(d.getFullYear(), d.getMonth() + 1, 0); }
export function daysInMonth(y: number, m: number): number { return new Date(y, m + 1, 0).getDate(); }
export function sameDay(a: Date, b: Date): boolean { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

export function formatLongDate(d: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}
export function monthLabel(d: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(d);
}
export function monthName(monthIndex: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(2026, monthIndex, 1));
}
export function weekdayShort(locale: string): string[] {
  // Monday-first
  const base = new Date(2026, 0, 5); // Monday
  return Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(addDays(base, i)));
}
export function weekdayNarrow(locale: string): string[] {
  const base = new Date(2026, 0, 5);
  return Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(addDays(base, i)));
}
export function weekdayLongMondayFirst(locale: string): string[] {
  const base = new Date(2026, 0, 5);
  return Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "long" }).format(addDays(base, i)));
}

export function formatShortDate(iso: string): string { return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`; }
export function shortTitle(s: string, max = 28): string { const t = s.trim(); return t.length > max ? t.slice(0, max) + "…" : t; }

// Legacy exports used by existing components (kept for compatibility)
export const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const DOW = ["LUN","MAR","MIÉ","JUE","VIE","SÁB","DOM"];
export const DOW_SHORT = ["L","M","X","J","V","S","D"];
export const DAY_NAMES_MON = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
