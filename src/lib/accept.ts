/** Same matching rules the browser applies to <input accept>. */
export function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  // No filter, or a wildcard ("*" / "*/*"), accepts every file.
  if (tokens.length === 0 || tokens.some((t) => t === "*" || t === "*/*")) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return tokens.some((t) => {
    if (t.startsWith(".")) return name.endsWith(t);
    if (t.endsWith("/*")) return type.startsWith(t.slice(0, -1));
    return type === t;
  });
}
