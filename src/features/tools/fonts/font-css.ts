import { FALLBACKS, WEIGHT_NAMES, type FontFamily } from "./catalog";

/** CSS family name, quoted when it needs to be. */
export function quoteFamily(name: string): string {
  return /^[a-z-]+$/i.test(name) ? name : `"${name.replace(/"/g, '\\"')}"`;
}

/** A complete font-family value with category-appropriate fallbacks. */
export function fontStack(f: Pick<FontFamily, "family" | "cat">): string {
  return `${quoteFamily(f.family)}, ${FALLBACKS[f.cat]}`;
}

const base = (file: string) => file.slice(file.lastIndexOf("/") + 1);

/**
 * @font-face rules for self-hosting the WOFF2 web fonts that ship in the ZIP (folder `dir`, relative to the CSS
 * file). Variable files declare their weight range so one file serves every weight.
 */
export function fontFaceCss(f: Pick<FontFamily, "family" | "preview" | "subsets">, dir = "webfonts"): string {
  const rules = f.preview.map((p) => {
    const lines = [
      `/* ${f.family} ${p.style === "italic" ? "Italic " : ""}${p.weight.includes(" ") ? `${p.weight.replace(" ", "–")} (variable)` : WEIGHT_NAMES[Number(p.weight)] ?? p.weight}, ${p.subset} */`,
      "@font-face {",
      `  font-family: ${quoteFamily(f.family)};`,
      `  font-style: ${p.style};`,
      `  font-weight: ${p.weight};`,
      "  font-display: swap;",
      `  src: url("${dir}/${base(p.file)}") format("woff2");`,
    ];
    if (p.unicodeRange) lines.push(`  unicode-range: ${p.unicodeRange};`);
    lines.push("}");
    return lines.join("\n");
  });
  return rules.join("\n\n") + "\n";
}

/** Short usage snippet: the stack plus a body rule. */
export function usageCss(f: Pick<FontFamily, "family" | "cat">, selector = "body"): string {
  return `${selector} {\n  font-family: ${fontStack(f)};\n}\n`;
}

/** Human-readable size, e.g. "123 KB". */
export function kb(bytes: number): string {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const LICENCE_SUMMARY: Record<FontFamily["license"], string> = {
  OFL: "  You may use, embed, modify and redistribute these fonts, including in commercial work.\n  You may not sell the font files on their own. Modified versions must not use any Reserved Font Name.",
  APACHE2: "  You may use, embed, modify and redistribute these fonts, including in commercial work.\n  Keep the licence and any copyright notices with the files when you redistribute them.",
  UFL: "  You may use, embed, modify and redistribute these fonts (with or without a fee), including in commercial work.\n  Keep the licence and copyright notice with them, and rename any modified version.",
};

/** README.txt placed in the download ZIP. */
export function readmeText(f: Pick<FontFamily, "family" | "designer" | "licenseName" | "licenseFile" | "ttf" | "preview" | "slug" | "copyright" | "license">): string {
  const ttfs = f.ttf.map((t) => `  static/${t.file}`).join("\n");
  const subsets = [...new Set(f.preview.map((p) => p.subset))].join(", ");
  return `${f.family}
Designed by ${f.designer}. Licensed under the ${f.licenseName} (see ${f.licenseFile}).
${f.copyright ? `${f.copyright}\n` : ""}
Downloaded from KissThePDF (https://www.kissthepdf.space${`/${f.slug}-font`}).
The files are unmodified copies of the family published in the Google Fonts library.

WHAT'S INSIDE
${ttfs}
  webfonts/*.woff2   web fonts for self-hosting (${subsets} characters only)
  ${f.slug}.css      @font-face rules for the web fonts
  ${f.licenseFile.padEnd(17)}the licence (keep it with the fonts if you share them)

INSTALL ON YOUR COMPUTER
  Windows: right-click each .ttf in the static folder and choose "Install" (or "Install for all users").
  macOS:   double-click a .ttf and click "Install Font" in Font Book, or drag the files into Font Book.
  Linux:   copy the .ttf files to ~/.local/share/fonts and run: fc-cache -f
  Restart open apps (Word, Photoshop, Canva desktop, Figma desktop) so they see the new font.

USE ON A WEBSITE
  Copy the webfonts folder and ${f.slug}.css next to your stylesheet, link or @import ${f.slug}.css,
  then set: font-family: "${f.family}", sans-serif;  (use serif, monospace or cursive as appropriate)
  The web fonts only contain the ${subsets} character sets. For other languages, convert the TTFs
  (they contain every character of the family) or use them directly.

LICENCE IN SHORT (not legal advice; the licence file is what counts)
${LICENCE_SUMMARY[f.license]}
`;
}
