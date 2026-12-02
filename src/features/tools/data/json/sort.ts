/** Recursive key sorting with order, natural-number and case options. */

export type SortKeyOptions = { order?: "asc" | "desc"; natural?: boolean; caseSensitive?: boolean };

export function keyComparator(opts: SortKeyOptions = {}): (a: string, b: string) => number {
  const collator = new Intl.Collator("en", { numeric: !!opts.natural, sensitivity: opts.caseSensitive ? "variant" : "base", caseFirst: "upper" });
  const dir = opts.order === "desc" ? -1 : 1;
  if (opts.caseSensitive && !opts.natural) return (a, b) => dir * (a < b ? -1 : a > b ? 1 : 0);
  return (a, b) => dir * (collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0));
}

export function sortJsonKeys(value: unknown, opts: SortKeyOptions = {}): unknown {
  const cmp = keyComparator(opts);
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(o).sort(cmp)) out[k] = walk(o[k]);
      return out;
    }
    return v;
  };
  return walk(value);
}
