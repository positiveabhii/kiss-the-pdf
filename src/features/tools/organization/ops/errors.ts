import { interpolate, type Translate, type TranslateVars } from "@/i18n/format";

import { UserFacingError } from "../../core/pdf-io";

/**
 * A user-facing error with values in it. `message` is the English sentence;
 * `source` and `vars` are kept so the interface can show it translated.
 */
export class TemplatedError extends UserFacingError {
  constructor(
    readonly source: string,
    readonly vars: TranslateVars
  ) {
    super(interpolate(source, vars));
  }
}

/** The error's message in the visitor's language, where we have one. */
export function errorText(err: unknown, t: Translate): string {
  if (err instanceof TemplatedError) return t(err.source, err.vars);
  return err instanceof Error ? t(err.message) : String(err);
}

/** `.catch(localized(t))` — for operations whose errors SimplePdfTool shows. */
export function localized(t: Translate) {
  return (err: unknown): never => {
    throw err instanceof TemplatedError ? new UserFacingError(t(err.source, err.vars)) : err;
  };
}
