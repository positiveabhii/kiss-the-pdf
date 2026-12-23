import { interpolate, type Translate, type TranslateVars } from "@/i18n/format";

/**
 * An error whose message has values in it. `message` is the English text;
 * `source` (marked with msg()) and `vars` let the page show it translated.
 * `vars.what` names the thing at fault and is translated too.
 */
export class UiError extends Error {
  source: string;
  vars?: TranslateVars;
  constructor(source: string, vars?: TranslateVars) {
    super(interpolate(source, vars));
    this.source = source;
    this.vars = vars;
  }
}

/** The text to show for anything thrown, in the page's language. */
export function errorText(e: unknown, t: Translate): string {
  if (e instanceof UiError) {
    const what = e.vars?.what;
    return t(e.source, typeof what === "string" ? { ...e.vars, what: t(what) } : e.vars);
  }
  return t(e instanceof Error ? e.message : String(e));
}
