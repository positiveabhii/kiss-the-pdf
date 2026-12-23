/**
 * Errors and messages from the image tools' non-React code. The English text
 * is marked with msg() and kept with its values, so the component that shows
 * it can translate it; `.message` stays the finished English sentence.
 */

import { interpolate, type Translate } from "@/i18n/format";

/** A value in a message; an Error is translated before it is filled in. */
type Vars = Record<string, string | number | Error>;

export class UserError extends Error {
  constructor(
    readonly source: string,
    readonly vars: Vars = {}
  ) {
    super(interpolate(source, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v instanceof Error ? v.message : v]))));
  }
}

/** What to show for something caught: translated where the English text is known. `fallback` is for non-Errors. */
export function errorText(e: unknown, t: Translate, fallback = ""): string {
  if (e instanceof UserError) return t(e.source, Object.fromEntries(Object.entries(e.vars).map(([k, v]) => [k, v instanceof Error ? errorText(v, t) : v])));
  return t(e instanceof Error ? e.message : fallback);
}
