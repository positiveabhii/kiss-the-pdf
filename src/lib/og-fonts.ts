import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Brand fonts for next/og images (blog covers, the site OG card). Satori needs
 * TTF/OTF, not the woff2 next/font serves, so static TTFs (SIL OFL) are vendored
 * in src/assets/fonts. Without these, ImageResponse falls back to a single
 * regular-weight font and every fontWeight is ignored.
 *
 * Use fontFamily "Display" for headings and "Body" for running text.
 */
const dir = join(process.cwd(), "src/assets/fonts");

let cache: Promise<{ name: string; data: Buffer; weight: 600 | 800; style: "normal" }[]> | undefined;

export function ogFonts() {
  cache ??= Promise.all([
    readFile(join(dir, "BricolageGrotesque-ExtraBold.ttf")),
    readFile(join(dir, "PlusJakartaSans-SemiBold.ttf")),
  ]).then(([display, body]) => [
    { name: "Display", data: display, weight: 800, style: "normal" },
    { name: "Body", data: body, weight: 600, style: "normal" },
  ]);
  return cache;
}
