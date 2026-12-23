import { interpolate, type Translate, type TranslateVars } from "@/i18n/format";

/**
 * An error with values in its message. `message` is the finished English text;
 * `source` and `vars` let the tool show the same sentence in the page's language.
 */
export class UserError extends Error {
  constructor(
    readonly source: string,
    readonly vars?: TranslateVars
  ) {
    super(interpolate(source, vars));
  }
}

/** The message of a thrown error in the page's language (values that are themselves marked strings are translated too). */
export function errorText(e: unknown, t: Translate): string {
  if (!(e instanceof UserError)) return t((e as Error).message);
  const vars = Object.fromEntries(Object.entries(e.vars ?? {}).map(([k, v]) => [k, typeof v === "string" ? t(v) : v]));
  return t(e.source, vars);
}
