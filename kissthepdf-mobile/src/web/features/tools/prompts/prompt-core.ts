// Copied from kissthepdf-web/src/features/tools/prompts/prompt-core.ts by scripts/sync-from-web.mjs (source sha256 ebdaa2267b27).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Blanks in a library prompt are written [UPPER CASE WORDS] (no lower-case
 * letters inside the brackets). Lower-case brackets such as [add number] are
 * instructions for Claude and are left alone.
 */
const BLANK = /\[([A-Z][^\][a-z\n]*)\]/g;

/** The distinct blanks in a prompt, in order of first appearance. */
export function promptBlanks(prompt: string): string[] {
  const seen = new Set<string>();
  for (const m of prompt.matchAll(BLANK)) seen.add(m[1]);
  return [...seen];
}

/** The prompt with every filled-in blank replaced; empty answers keep the [BLANK]. */
export function fillPrompt(prompt: string, values: Record<string, string>): string {
  return prompt.replace(BLANK, (whole, name: string) => {
    const v = values[name]?.trim();
    return v ? v : whole;
  });
}

/** Blanks for pasted material get a large text box. */
export function isLongBlank(name: string): boolean {
  return name.startsWith("PASTE");
}

const KEEP_UPPER = new Set(["PDF", "PDFS", "SQL", "CSV", "ATS", "STAR", "NDA", "EMI", "ID", "A", "B"]);

/** "JOB TITLE, E.G. CLIENT" → "Job title, e.g. client" for a field label. */
export function blankLabel(name: string): string {
  const words = name.split(/(\s+)/).map((w) => {
    const bare = w.replace(/[^A-Z]/g, "");
    if (KEEP_UPPER.has(bare)) return w;
    return w.toLowerCase();
  });
  const s = words.join("");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * claude.ai prefills a new chat from the `q` parameter. Servers commonly reject
 * URLs past about 8 KB, so a longer prompt (usually one with pasted material)
 * gets no link and is copied instead.
 */
export const OPEN_IN_CLAUDE_MAX_URL = 8000;

export function openInClaudeUrl(text: string): string | null {
  const url = `https://claude.ai/new?q=${encodeURIComponent(text)}`;
  return url.length > OPEN_IN_CLAUDE_MAX_URL ? null : url;
}
