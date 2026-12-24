import type { CSSBeautifyOptions, HTMLBeautifyOptions, JSBeautifyOptions } from "js-beautify";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const en: Translate = makeTranslate(undefined);

/** HTML / CSS / JavaScript beautifying through js-beautify (loaded on demand). */

export type WebLang = "html" | "css" | "js";
export type BeautifyIndent = "2" | "4" | "tab";

export type BeautifyOptions = {
  indent: BeautifyIndent;
  /** 0 = never wrap. */
  wrap: number;
  /** JS/CSS braces. */
  braceStyle: "collapse" | "expand" | "end-expand";
  /** HTML attribute wrapping. */
  wrapAttributes: "auto" | "force" | "force-aligned" | "force-expand-multiline";
  /** Keep up to this many blank lines in a row. */
  maxBlankLines: number;
};

export const DEFAULT_BEAUTIFY: BeautifyOptions = { indent: "2", wrap: 0, braceStyle: "collapse", wrapAttributes: "auto", maxBlankLines: 1 };

export function beautifyConfig(lang: WebLang, o: BeautifyOptions): JSBeautifyOptions & CSSBeautifyOptions & HTMLBeautifyOptions {
  const base = {
    indent_size: o.indent === "4" ? 4 : o.indent === "tab" ? 1 : 2,
    indent_char: o.indent === "tab" ? "\t" : " ",
    indent_with_tabs: o.indent === "tab",
    wrap_line_length: o.wrap,
    preserve_newlines: o.maxBlankLines > 0,
    max_preserve_newlines: o.maxBlankLines,
    end_with_newline: false,
  };
  if (lang === "css") return { ...base, newline_between_rules: true, selector_separator_newline: true, brace_style: o.braceStyle === "expand" ? "expand" : "collapse" };
  if (lang === "js") return { ...base, brace_style: o.braceStyle, space_before_conditional: true, keep_array_indentation: false, unescape_strings: false, jslint_happy: false, e4x: true };
  return {
    ...base,
    wrap_attributes: o.wrapAttributes,
    indent_inner_html: false,
    indent_scripts: "normal",
    brace_style: o.braceStyle,
    extra_liners: [],
    templating: ["auto"],
  } as HTMLBeautifyOptions;
}

export async function beautify(lang: WebLang, input: string, o: BeautifyOptions): Promise<string> {
  const mod = await import("js-beautify");
  const b = (mod as unknown as { default?: typeof mod }).default ?? mod;
  const cfg = beautifyConfig(lang, o);
  return lang === "html" ? b.html(input, cfg) : lang === "css" ? b.css(input, cfg) : b.js(input, cfg);
}

/**
 * js-beautify never throws on bad input, so give people a hint when the code
 * is obviously unbalanced (it usually still formats, just oddly).
 */
export function balanceWarning(lang: WebLang, input: string, t: Translate = en): string | undefined {
  if (lang === "html") return undefined;
  const stripped = stripStringsAndComments(input, lang);
  const pairs: [string, string, string][] = [
    ["{", "}", msg("Unbalanced braces: {open} \"{\" vs {close} \"}\". The output may be indented oddly until that is fixed.")],
    ["(", ")", msg("Unbalanced parentheses: {open} \"(\" vs {close} \")\". The output may be indented oddly until that is fixed.")],
    ["[", "]", msg("Unbalanced brackets: {open} \"[\" vs {close} \"]\". The output may be indented oddly until that is fixed.")],
  ];
  for (const [open, close, message] of pairs) {
    const a = stripped.split(open).length - 1;
    const b = stripped.split(close).length - 1;
    if (a !== b) return t(message, { open: a, close: b });
  }
  return undefined;
}

/** Removes string literals and comments (rough; for counting brackets only). */
export function stripStringsAndComments(src: string, lang: WebLang = "js"): string {
  if (lang === "css") return src.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, "");
  return src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/g, "");
}
