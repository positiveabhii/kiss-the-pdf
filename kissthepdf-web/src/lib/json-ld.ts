/**
 * Serialises structured data for <script type="application/ld+json">.
 * `<` is escaped as < so copy containing "</script>" (common in developer
 * tool text) can't close the tag early; JSON parsers read it back unchanged.
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
