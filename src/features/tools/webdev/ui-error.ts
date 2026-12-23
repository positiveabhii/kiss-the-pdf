import { interpolate, type Translate, type TranslateVars } from "@/i18n/format";

/**
 * An error whose message can be shown in the page's language: `source` is the
 * msg()-marked English template, `message` is the English with values filled in.
 */
export class UiError extends Error {
  constructor(
    readonly source: string,
    readonly vars?: TranslateVars,
  ) {
    super(interpolate(source, vars));
  }
}

/** The message of anything thrown, translated when it was marked for it. */
export function errorText(t: Translate, e: unknown): string {
  if (e instanceof UiError) return t(e.source, e.vars);
  return t(e instanceof Error ? e.message : String(e));
}
