/** Standalone HTML documents for Markdown previews, HTML export and printing to PDF. */

export type MdTheme = "clean" | "serif" | "github" | "compact";

export const MD_THEMES: { value: MdTheme; label: string }[] = [
  { value: "clean", label: "Clean (sans)" },
  { value: "serif", label: "Book (serif)" },
  { value: "github", label: "GitHub-like" },
  { value: "compact", label: "Compact" },
];

const BASE = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;padding:24px;color:#1f2328;background:#fff;line-height:1.6;word-wrap:break-word;overflow-wrap:anywhere}
h1,h2,h3,h4,h5,h6{line-height:1.25;margin:1.4em 0 .6em;font-weight:700}
h1{font-size:2em;padding-bottom:.3em;border-bottom:1px solid #d8dee4}
h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid #d8dee4}
h3{font-size:1.25em}h4{font-size:1em}h5{font-size:.875em}h6{font-size:.85em;color:#59636e}
body>:first-child{margin-top:0}
p,ul,ol,blockquote,pre,table{margin:0 0 1em}
a{color:#0969da;text-decoration:underline}
img{max-width:100%;height:auto}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.88em;background:#eff1f3;border-radius:5px;padding:.15em .35em}
pre{background:#f6f8fa;border-radius:8px;padding:14px 16px;overflow:auto;line-height:1.45}
pre code{background:none;padding:0;font-size:.85em}
blockquote{margin-left:0;padding:0 1em;color:#59636e;border-left:.25em solid #d1d9e0}
ul,ol{padding-left:2em}
li+li{margin-top:.25em}
li.task-list-item{list-style:none;margin-left:-1.4em}
li.task-list-item input{margin:0 .4em 0 0;vertical-align:middle}
hr{height:2px;border:0;background:#d1d9e0;margin:1.5em 0}
table{border-collapse:collapse;display:block;max-width:100%;overflow:auto}
th,td{border:1px solid #d1d9e0;padding:6px 13px}
th{background:#f6f8fa;font-weight:600}
tr:nth-child(2n) td{background:#fafbfc}
del{color:#59636e}
@media print{body{padding:0}pre,blockquote,table,img{break-inside:avoid}h1,h2,h3{break-after:avoid}a{color:inherit}}
`;

const THEME_CSS: Record<MdTheme, string> = {
  clean: `body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;font-size:16px;max-width:820px;margin:0 auto}`,
  serif: `body{font-family:Georgia,"Times New Roman","Noto Serif",serif;font-size:17px;line-height:1.7;max-width:720px;margin:0 auto}h1,h2{border:0}h1,h2,h3{font-family:Georgia,serif}`,
  github: `body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;font-size:16px;max-width:900px;margin:0 auto}`,
  compact: `body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",Arial,sans-serif;font-size:13px;line-height:1.45}h1{font-size:1.6em}h2{font-size:1.3em}p,ul,ol,blockquote,pre,table{margin-bottom:.7em}`,
};

export type PrintSetup = { size: "A4" | "letter" | "legal" | "A5"; margin: number; landscape: boolean };

/** A complete HTML document. `title` is escaped; `body` must already be safe HTML (from markdownToHtml). */
export function mdDocument(body: string, opts: { title?: string; theme?: MdTheme; print?: PrintSetup; fontSize?: number } = {}): string {
  const theme = opts.theme ?? "clean";
  const title = (opts.title ?? "Document").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);
  const page = opts.print ? `@page{size:${opts.print.size}${opts.print.landscape ? " landscape" : ""};margin:${opts.print.margin}mm}` : "";
  const font = opts.fontSize ? `body{font-size:${opts.fontSize}px}` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${BASE}${THEME_CSS[theme]}${font}${page}</style>
</head>
<body>
${body}</body>
</html>
`;
}

/** First heading or first line, for file names and document titles. */
export function mdTitle(md: string): string {
  const h = /^#{1,6}\s+(.+?)\s*#*\s*$/m.exec(md)?.[1] ?? md.split("\n").find((l) => l.trim())?.trim() ?? "";
  return h.replace(/[*_`[\]()#>]/g, "").slice(0, 80).trim() || "document";
}

export function fileSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "document"
  );
}

/** Example document used by the Markdown editor and Markdown to PDF. */
export const MD_SAMPLE = `# Project Notes

A **free** Markdown editor with a *live* preview. Everything stays in your browser.

## Checklist

- [x] Write the outline
- [ ] Add screenshots
- [ ] Share with the team

## Comparison

| Feature | Supported | Notes |
|:--------|:---------:|------:|
| Tables | Yes | GitHub style |
| Task lists | Yes | \`- [ ]\` |
| Raw HTML | No | shown as text |

## Code

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
\`\`\`

> Tip: links like https://example.com become clickable automatically.

1. Numbered lists
2. ~~Strikethrough~~ and \`inline code\`
   - Nested items too
`;
