/**
 * Marks an English string for translation where it is defined (module-level
 * constants, config) without translating it there. Translate it where it is
 * shown: `t(LABEL)`. scripts/i18n-extract.mjs collects both `msg("…")` and `t("…")`.
 */
export function msg<S extends string>(source: S): S {
  return source;
}
