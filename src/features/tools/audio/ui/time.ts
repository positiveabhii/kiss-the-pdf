/** m:ss.t (or h:mm:ss.t) for timeline readouts. */
export function fmtTime(sec: number, decimals = 1): string {
  if (!Number.isFinite(sec)) return "—";
  const neg = sec < 0;
  const s = Math.abs(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = s - h * 3600 - m * 60;
  const secStr = rest.toFixed(decimals).padStart(decimals ? decimals + 3 : 2, "0");
  return `${neg ? "-" : ""}${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${secStr}`;
}

/** Parses "1:23.4", "83.4", "1:02:03" into seconds; NaN when it can't. */
export function parseTime(text: string): number {
  const t = text.trim();
  if (!t) return NaN;
  const parts = t.split(":").map((p) => p.trim());
  if (parts.some((p) => !/^\d*\.?\d*$/.test(p) || p === "" || p === ".")) return NaN;
  return parts.reduce((acc, p) => acc * 60 + parseFloat(p), 0);
}

/** A readable step for timeline grid lines at this zoom (pixels per second). */
export function gridStep(pxPerSec: number): number {
  const steps = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600];
  return steps.find((s) => s * pxPerSec >= 70) ?? 3600;
}

export function fmtBytes(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 2 : 1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

export function fmtDb(db: number, digits = 1): string {
  return Number.isFinite(db) ? `${db > 0 ? "+" : ""}${db.toFixed(digits)}` : "−∞";
}
