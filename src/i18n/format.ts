/** Flat catalog: the English source string → its translation. Missing entries fall back to English. */
export type Catalog = Record<string, string>;

export type TranslateVars = Record<string, string | number>;

/** Replaces {name} placeholders. Numbers are formatted for the locale when one is given. */
export function interpolate(text: string, vars?: TranslateVars, tag?: string): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const v = vars[key];
    if (v === undefined) return whole;
    return typeof v === "number" && tag ? v.toLocaleString(tag) : String(v);
  });
}

export type Translate = (source: string, vars?: TranslateVars) => string;

export function makeTranslate(catalog: Catalog | undefined, tag?: string): Translate {
  return (source, vars) => interpolate(catalog?.[source] || source, vars, tag);
}
