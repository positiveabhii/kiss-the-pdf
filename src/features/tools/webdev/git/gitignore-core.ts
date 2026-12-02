/**
 * Combines .gitignore templates: each template gets a section header, a
 * pattern already written by an earlier template is dropped, and a comment
 * is kept only while at least one pattern under it survives.
 */

export type Section = { name: string; body: string };

const isComment = (line: string) => line.startsWith("#");

/** The form of a pattern used to detect duplicates (trailing spaces are not significant unless escaped). */
export function normalizePattern(line: string): string {
  return line.replace(/(?<!\\)\s+$/, "").replace(/^\s+/, "");
}

export function mergeGitignore(sections: Section[], options: { headers?: boolean; comments?: boolean } = {}): { text: string; patterns: number; duplicates: number } {
  const headers = options.headers ?? true;
  const comments = options.comments ?? true;
  const seen = new Set<string>();
  const out: string[] = [];
  let duplicates = 0;

  for (const section of sections) {
    const blocks = section.body.replace(/\r\n?/g, "\n").split(/\n\s*\n/);
    const kept: string[][] = [];
    for (const block of blocks) {
      const lines = block.split("\n");
      const result: string[] = [];
      let pending: string[] = [];
      let any = false;
      for (const raw of lines) {
        const line = normalizePattern(raw);
        if (!line) continue;
        if (isComment(line)) {
          if (comments) pending.push(line);
          continue;
        }
        if (seen.has(line)) {
          duplicates++;
          continue;
        }
        seen.add(line);
        result.push(...pending, line);
        pending = [];
        any = true;
      }
      if (any) kept.push(result);
    }
    if (!kept.length) continue;
    if (out.length) out.push("");
    if (headers) out.push(`### ${section.name} ###`);
    kept.forEach((b, i) => {
      if (i > 0) out.push("");
      out.push(...b);
    });
  }
  return { text: out.length ? out.join("\n") + "\n" : "", patterns: seen.size, duplicates };
}

/** Quick check of how git reads one pattern line, for the "explain" hints. */
export function explainPattern(line: string): string {
  const p = normalizePattern(line);
  if (!p) return "Blank line: ignored by git.";
  if (p.startsWith("#")) return "Comment.";
  const neg = p.startsWith("!");
  const body = neg ? p.slice(1) : p;
  const dir = body.endsWith("/");
  const anchored = body.replace(/\/$/, "").includes("/");
  const parts = [
    neg ? "Re-includes (un-ignores)" : "Ignores",
    dir ? "directories only" : "files and directories",
    anchored ? "relative to this .gitignore's folder" : "at any depth",
  ];
  return parts.join(", ") + ".";
}
