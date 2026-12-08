// Copied from kissthepdf-web/src/features/tools/social/template-core.ts by scripts/sync-from-web.mjs (source sha256 f044af3fa51b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure helpers for the Social text templates: `{token}` filling and
 * `[placeholder]` detection. Unit-tested in templates.test.ts.
 */

/** `[Your hook]`-style placeholders the user still has to replace. */
export const PLACEHOLDER_RE = /\[[^\]\n]{2,80}\]/g;

/** `{key}` tokens a template fills from the tool's fields. */
export const TOKEN_RE = /\{(\w+)\}/g;

/** Replaces `{key}` tokens with the value, or a `[hint]` placeholder when the value is empty. */
export function fillTokens(body: string, values: Record<string, string | undefined>, hints: Record<string, string> = {}): string {
  return body.replace(TOKEN_RE, (_, k: string) => values[k]?.trim() || `[${hints[k] ?? k}]`);
}

/** Token names a template uses. */
export function tokensIn(body: string): string[] {
  return [...body.matchAll(TOKEN_RE)].map((m) => m[1]);
}

export function placeholdersIn(text: string): string[] {
  return text.match(PLACEHOLDER_RE) ?? [];
}
