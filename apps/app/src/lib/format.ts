/** Utilidades de formato y parseo compartidas (cliente y servidor). */

/** 102345 → "1:42.345" */
export function formatLap(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return "—";
  const neg = ms < 0;
  const abs = Math.abs(Math.round(ms));
  const min = Math.floor(abs / 60000);
  const sec = Math.floor((abs % 60000) / 1000);
  const milli = abs % 1000;
  const s = `${min > 0 ? `${min}:${String(sec).padStart(2, "0")}` : sec}.${String(milli).padStart(3, "0")}`;
  return neg ? `-${s}` : s;
}

/** Diferencia con signo: +0.345 / -1.204 */
export function formatDelta(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return "—";
  const sign = ms > 0 ? "+" : ms < 0 ? "−" : "±";
  return `${sign}${formatLap(Math.abs(ms))}`;
}

/**
 * Acepta "1:42.345", "1:42,345", "102.345", "1.42.345", "01:42.3" → milisegundos.
 * Devuelve null si no es un tiempo válido.
 */
export function parseLap(input: string | number | null | undefined): number | null {
  if (input == null) return null;
  if (typeof input === "number") return Number.isFinite(input) && input > 0 ? Math.round(input) : null;
  const s = input.trim().replace(",", ".");
  if (!s) return null;
  let m = s.match(/^(\d{1,2})[:'.](\d{1,2})[.:](\d{1,3})$/);
  if (m) {
    const [, mm, ss, frac] = m;
    if (Number(ss) >= 60) return null;
    return Number(mm) * 60000 + Number(ss) * 1000 + Number(frac.padEnd(3, "0"));
  }
  m = s.match(/^(\d{1,2}):(\d{1,2})$/);
  if (m) return Number(m[2]) >= 60 ? null : Number(m[1]) * 60000 + Number(m[2]) * 1000;
  m = s.match(/^(\d{1,4})(?:\.(\d{1,3}))?$/);
  if (m) return Number(m[1]) * 1000 + Number((m[2] ?? "0").padEnd(3, "0"));
  return null;
}

/** "28.1; 35.4 ; 38.7" → [28100, 35400, 38700] */
export function parseSectors(input: string | number[] | null | undefined): number[] | null {
  if (input == null) return [];
  if (Array.isArray(input)) return input.every((n) => Number.isFinite(n) && n > 0) ? input.map(Math.round) : null;
  const parts = input.split(/[;|\s]+|,(?=\s)/).map((p) => p.trim()).filter(Boolean);
  const out: number[] = [];
  for (const p of parts) {
    const v = parseLap(p);
    if (v == null) return null;
    out.push(v);
  }
  return out;
}

export function formatDate(d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", ...opts }).format(date);
}

export function formatNumber(n: number | null | undefined, unit?: string, digits = 2) {
  if (n == null || !Number.isFinite(n)) return "—";
  const v = new Intl.NumberFormat("es-ES", { maximumFractionDigits: digits }).format(n);
  return unit ? `${v} ${unit}` : v;
}

export const BAR_TO_PSI = 14.5038;
export function formatPressure(bar: number | null | undefined, unit: string = "bar") {
  if (bar == null) return "—";
  return unit === "psi" ? formatNumber(bar * BAR_TO_PSI, "psi", 1) : formatNumber(bar, "bar", 2);
}
