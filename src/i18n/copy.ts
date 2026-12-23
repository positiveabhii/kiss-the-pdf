import { TEMPLATED_COPY } from "@/config/seo/pages";
import type { Catalog, Translate } from "./format";

/** The catalog key of a string: its template when the English has live counts in it. */
export const copyKey = (s: string) => TEMPLATED_COPY[s]?.source ?? s;

/** Translates page copy, including copy with live counts (through its template). */
export function translateCopy(t: Translate, s: string): string {
  const tpl = TEMPLATED_COPY[s];
  return tpl ? t(tpl.source, tpl.vars) : t(s);
}

export const hasCopy = (cat: Catalog, s: string) => !!cat[copyKey(s)];
