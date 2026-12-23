import { makeTranslate, type Translate } from "@/i18n/format";
/** Escape text as a JSON string literal, and back. */


const EN: Translate = makeTranslate(undefined);

export function escapeJsonString(text: string, opts: { quotes?: boolean; asciiOnly?: boolean; slashes?: boolean } = {}): string {
  let s = JSON.stringify(text);
  if (opts.asciiOnly) s = s.replace(/[\u007f-￿]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  if (opts.slashes) s = s.replace(/\//g, "\\/");
  return opts.quotes ? s : s.slice(1, -1);
}

/**
 * Turns an escaped JSON string (with or without surrounding quotes) back into
 * plain text. Raw line breaks and tabs inside are tolerated.
 */
export function unescapeJsonString(text: string, t: Translate = EN): string {
  let src = text.trim();
  if (!src) return "";
  if (!(src.length >= 2 && src.startsWith('"') && src.endsWith('"') && !src.endsWith('\\"'))) src = `"${src}"`;
  // Tolerate literal control characters people paste from logs.
  src = src.replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
  try {
    const v = JSON.parse(src);
    if (typeof v !== "string") throw new Error();
    return v;
  } catch {
    // Find the first bad escape or bare quote for a useful message.
    const inner = src.slice(1, -1);
    for (let i = 0; i < inner.length; i++) {
      if (inner[i] === "\\") {
        const nx = inner[i + 1];
        if (nx === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(inner.slice(i + 2, i + 6))) throw new Error(t("Invalid \\u escape at character {position}: it needs exactly four hex digits, like \\u00e9.", { position: i + 1 }));
          i += 5;
        } else if (!nx || !'"\\/bfnrt'.includes(nx)) {
          throw new Error(t('Invalid escape "{escape}" at character {position}. JSON only allows {allowed}.', { escape: `\\${nx ?? ""}`, position: i + 1, allowed: '\\" \\\\ \\/ \\b \\f \\n \\r \\t \\uXXXX' }));
        } else i++;
      } else if (inner[i] === '"') {
        throw new Error(t('Unescaped double quote at character {position}. Inside a JSON string it must be written as \\".', { position: i + 1 }));
      }
    }
    throw new Error(t("This is not a valid escaped JSON string."));
  }
}
