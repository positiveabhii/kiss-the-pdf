import { childPath, typeOf } from "./path";

/**
 * Semantic JSON diff: compares values, not text. Object key order never
 * matters; array order matters unless `ignoreArrayOrder` is set.
 */

export type DiffKind = "added" | "removed" | "changed";
export type DiffEntry = { kind: DiffKind; path: string; before?: unknown; after?: unknown };

/** Stable serialisation with sorted keys (used to compare values regardless of key order). */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}

export function diffJson(a: unknown, b: unknown, opts: { ignoreArrayOrder?: boolean; limit?: number } = {}): DiffEntry[] {
  const out: DiffEntry[] = [];
  const limit = opts.limit ?? 5000;
  const walk = (x: unknown, y: unknown, path: string) => {
    if (out.length >= limit) return;
    const tx = typeOf(x);
    const ty = typeOf(y);
    if (tx !== ty) {
      out.push({ kind: "changed", path, before: x, after: y });
      return;
    }
    if (tx === "object") {
      const ox = x as Record<string, unknown>;
      const oy = y as Record<string, unknown>;
      for (const k of Object.keys(ox)) {
        if (!(k in oy)) out.push({ kind: "removed", path: childPath(path, k), before: ox[k] });
        else walk(ox[k], oy[k], childPath(path, k));
      }
      for (const k of Object.keys(oy)) if (!(k in ox)) out.push({ kind: "added", path: childPath(path, k), after: oy[k] });
      return;
    }
    if (tx === "array") {
      const ax = x as unknown[];
      const ay = y as unknown[];
      if (opts.ignoreArrayOrder) {
        const pool = new Map<string, number[]>();
        ay.forEach((v, j) => {
          const key = canonical(v);
          pool.set(key, [...(pool.get(key) ?? []), j]);
        });
        const unmatchedX: number[] = [];
        ax.forEach((v, i) => {
          const list = pool.get(canonical(v));
          if (list?.length) list.shift();
          else unmatchedX.push(i);
        });
        const unmatchedY = [...pool.values()].flat().sort((p, q) => p - q);
        // Pair leftovers by position so a changed element reads as "changed", not removed + added.
        const pairs = Math.min(unmatchedX.length, unmatchedY.length);
        for (let k = 0; k < pairs; k++) walk(ax[unmatchedX[k]], ay[unmatchedY[k]], childPath(path, unmatchedY[k]));
        for (const i of unmatchedX.slice(pairs)) out.push({ kind: "removed", path: childPath(path, i), before: ax[i] });
        for (const j of unmatchedY.slice(pairs)) out.push({ kind: "added", path: childPath(path, j), after: ay[j] });
        return;
      }
      const common = Math.min(ax.length, ay.length);
      for (let i = 0; i < common; i++) walk(ax[i], ay[i], childPath(path, i));
      for (let i = common; i < ax.length; i++) out.push({ kind: "removed", path: childPath(path, i), before: ax[i] });
      for (let i = common; i < ay.length; i++) out.push({ kind: "added", path: childPath(path, i), after: ay[i] });
      return;
    }
    if (!Object.is(x, y)) out.push({ kind: "changed", path, before: x, after: y });
  };
  walk(a, b, "$");
  return out;
}

export function preview(v: unknown, max = 80): string {
  const s = v === undefined ? "undefined" : JSON.stringify(v);
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

/** Plain-text report, one change per line. */
export function diffReport(entries: DiffEntry[]): string {
  return entries
    .map((e) =>
      e.kind === "added" ? `+ ${e.path}: ${preview(e.after, 200)}` : e.kind === "removed" ? `- ${e.path}: ${preview(e.before, 200)}` : `~ ${e.path}: ${preview(e.before, 200)} → ${preview(e.after, 200)}`
    )
    .join("\n");
}
