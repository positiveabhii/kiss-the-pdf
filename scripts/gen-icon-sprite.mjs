#!/usr/bin/env node
/**
 * Writes public/i/<content hash>.svg: one <symbol> per tool icon (the lucide
 * icons src/components/layout/tool-icon-map.ts names) plus the UI icons repeated
 * in long lists. <SpriteIcon> (src/components/icons/sprite-icon.tsx) points at it
 * with <use>, so a page carries ~60 bytes per icon instead of each icon's full
 * SVG (the tool directory alone had 1,100 of them), and the browser downloads the
 * shapes once. next.config.ts finds the file and passes its URL to the app. Runs
 * before dev and build.
 */
import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(root + "/", { alias: { "@": join(root, "src") }, jsx: true });

const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const lucide = await import("lucide-react");
const { TOOL_ICONS } = await jiti.import(join(root, "src/components/layout/tool-icon-map.ts"));
const { SPRITE_UI_ICONS } = await jiti.import(join(root, "src/components/icons/sprite-names.ts"));

const icons = { ...TOOL_ICONS };
for (const name of SPRITE_UI_ICONS) {
  if (!lucide[name]) throw new Error(`gen-icon-sprite: lucide-react has no icon named ${name}`);
  icons[name] = lucide[name];
}

const symbols = Object.entries(icons)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, Icon]) => {
    const svg = renderToStaticMarkup(createElement(Icon));
    const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return `<symbol id="${name}" viewBox="0 0 24 24">${inner}</symbol>`;
  });

const sprite = `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`;
const hash = createHash("sha256").update(sprite).digest("hex").slice(0, 8);
const dir = join(root, "public/i");
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, `${hash}.svg`), sprite);
console.log(`gen-icon-sprite: ${symbols.length} icons, ${(sprite.length / 1024).toFixed(0)} KB → public/i/${hash}.svg`);
