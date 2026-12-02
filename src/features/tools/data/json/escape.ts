/** Escape text as a JSON string literal, and back. */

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
export function unescapeJsonString(text: string): string {
  let t = text.trim();
  if (!t) return "";
  if (!(t.length >= 2 && t.startsWith('"') && t.endsWith('"') && !t.endsWith('\\"'))) t = `"${t}"`;
  // Tolerate literal control characters people paste from logs.
  t = t.replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
  try {
    const v = JSON.parse(t);
    if (typeof v !== "string") throw new Error();
    return v;
  } catch {
    // Find the first bad escape or bare quote for a useful message.
    const inner = t.slice(1, -1);
    for (let i = 0; i < inner.length; i++) {
      if (inner[i] === "\\") {
        const nx = inner[i + 1];
        if (nx === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(inner.slice(i + 2, i + 6))) throw new Error(`Invalid \\u escape at character ${i + 1}: it needs exactly four hex digits, like \\u00e9.`);
          i += 5;
        } else if (!nx || !'"\\/bfnrt'.includes(nx)) {
          throw new Error(`Invalid escape "\\${nx ?? ""}" at character ${i + 1}. JSON only allows \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\uXXXX.`);
        } else i++;
      } else if (inner[i] === '"') {
        throw new Error(`Unescaped double quote at character ${i + 1}. Inside a JSON string it must be written as \\".`);
      }
    }
    throw new Error("This is not a valid escaped JSON string.");
  }
}
