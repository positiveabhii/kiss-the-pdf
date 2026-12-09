#!/usr/bin/env node
// Makes the Google Play graphics from the app's real icon and the brand fonts.
//
//   node store/google-play/graphics/generate.mjs
//
// Writes, next to this script:
//   icon-512.png          512 x 512, 32-bit PNG (RGBA), full square: Play applies its own mask
//   feature-graphic.png   1024 x 500, 24-bit PNG with no alpha
//   feature-graphic.svg   the source of the feature graphic, for reference
//
// sharp comes from the website's node_modules (../kissthepdf-web); fontkit and
// the fonts come from this app. Text is drawn as vector paths from the font
// files, so the result doesn't depend on which fonts are installed.
import { Buffer } from "node:buffer";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..", "..", "..");
const webRoot = join(appRoot, "..", "kissthepdf-web");

const sharp = createRequire(join(webRoot, "package.json"))("sharp");
const fontkit = createRequire(join(appRoot, "package.json"))("@pdf-lib/fontkit");

// Brand colours: kissthepdf-web/src/app/globals.css and src/theme/tokens.ts.
const CREAM = "#FFFBF2"; // --color-cream, app bg
const PINK = "#FFD5D5"; // icon and adaptive-icon background
const INK = "#15112E"; // --color-ink, borders and chunky shadows
const INK_SOFT = "#3B3660"; // --color-ink-soft
const RED = "#D60D17"; // the icon's mark (sampled from icon.png)
const BUTTER = "#FFD45C"; // --color-butter
const MINT_SOFT = "#DDF8EA"; // --color-mint-soft

const font = (name) => fontkit.create(readFileSync(join(appRoot, "assets/fonts", name)));
const display = font("BricolageGrotesque-ExtraBold.ttf");
const bodyBold = font("PlusJakartaSans-Bold.ttf");
const bodyExtra = font("PlusJakartaSans-ExtraBold.ttf");

/** Width of `text` in px at `size`. */
function measure(f, text, size) {
  const run = f.layout(text);
  return (run.positions.reduce((w, p) => w + p.xAdvance, 0) * size) / f.unitsPerEm;
}

/** `text` as one SVG path, left edge at x, baseline at y. */
function textPath(f, text, size, x, y, fill) {
  const run = f.layout(text);
  const scale = size / f.unitsPerEm;
  let pen = 0;
  const parts = [];
  run.glyphs.forEach((g, i) => {
    const pos = run.positions[i];
    const d = g.path.toSVG();
    if (d) {
      const gx = x + (pen + pos.xOffset) * scale;
      const gy = y - pos.yOffset * scale;
      // Font units are y-up; SVG is y-down.
      parts.push(`<path transform="translate(${gx.toFixed(2)} ${gy.toFixed(2)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${d}"/>`);
    }
    pen += pos.xAdvance;
  });
  return `<g fill="${fill}">${parts.join("")}</g>`;
}

/** A pill with a 3px ink border and a chunky shadow, like the website's chips. */
function chip(text, x, y, bg) {
  const size = 22;
  const padX = 18;
  const h = 46;
  const w = measure(bodyBold, text, size) + padX * 2;
  const svg = `
    <rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${h / 2}" fill="${INK}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${INK}" stroke-width="3"/>
    ${textPath(bodyBold, text, size, x + padX, y + 31, INK)}`;
  return { svg, w };
}

async function makeIcon() {
  const out = join(here, "icon-512.png");
  await sharp(join(appRoot, "assets/images/icon.png"))
    .resize(512, 512, { kernel: "lanczos3" })
    .ensureAlpha()
    .png({ compressionLevel: 9 })
    .toFile(out);
  return out;
}

async function makeFeatureGraphic() {
  const W = 1024;
  const H = 500;

  // Icon tile on the left, inside a safe margin.
  const tile = 300;
  const tileX = 84;
  const tileY = (H - tile) / 2 - 4;
  const iconPng = await sharp(join(appRoot, "assets/images/icon.png")).resize(tile, tile).png().toBuffer();
  const iconHref = `data:image/png;base64,${iconPng.toString("base64")}`;

  // Text block on the right.
  const tx = tileX + tile + 64;
  const titleSize = 76;
  const title = textPath(display, "KissThePDF", titleSize, tx, 168, INK);
  const line1 = textPath(bodyExtra, "PDF tools, a scanner and", 30, tx, 226, INK_SOFT);
  const line2 = textPath(bodyExtra, "everyday utilities", 30, tx, 266, INK_SOFT);

  // Chips: two rows, wrapped to the safe width.
  const maxRight = W - 64;
  const labels = [
    ["Files stay on your phone", MINT_SOFT],
    ["No account", "#FFFFFF"],
    ["No ads", "#FFFFFF"],
    ["Open source", BUTTER],
  ];
  let cx = tx;
  let cy = 304;
  const chips = [];
  for (const [label, bg] of labels) {
    let c = chip(label, cx, cy, bg);
    if (cx + c.w > maxRight) {
      cx = tx;
      cy += 62;
      c = chip(label, cx, cy, bg);
    }
    chips.push(c.svg);
    cx += c.w + 14;
  }
  const textRight = Math.max(tx + measure(display, "KissThePDF", titleSize), tx + measure(bodyExtra, "PDF tools, a scanner and", 30));
  if (textRight > maxRight) throw new Error(`Text runs into the edge margin (${Math.round(textRight)} > ${maxRight})`);
  if (cy + 50 > H - 40) throw new Error("Chips run into the bottom margin");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${CREAM}"/>
  <circle cx="${W + 10}" cy="10" r="140" fill="${PINK}"/>
  <circle cx="20" cy="${H + 30}" r="120" fill="${PINK}"/>
  <rect x="${tileX + 8}" y="${tileY + 8}" width="${tile}" height="${tile}" rx="56" fill="${INK}"/>
  <clipPath id="tile"><rect x="${tileX}" y="${tileY}" width="${tile}" height="${tile}" rx="56"/></clipPath>
  <image x="${tileX}" y="${tileY}" width="${tile}" height="${tile}" href="${iconHref}" xlink:href="${iconHref}" clip-path="url(#tile)"/>
  <rect x="${tileX}" y="${tileY}" width="${tile}" height="${tile}" rx="56" fill="none" stroke="${INK}" stroke-width="4"/>
  ${title}
  <rect x="${tx}" y="182" width="96" height="6" rx="3" fill="${RED}"/>
  ${line1}
  ${line2}
  ${chips.join("\n")}
</svg>`;

  writeFileSync(join(here, "feature-graphic.svg"), svg);
  const out = join(here, "feature-graphic.png");
  await sharp(Buffer.from(svg), { density: 72 })
    .resize(W, H)
    .flatten({ background: CREAM })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(out);
  return out;
}

const files = [await makeIcon(), await makeFeatureGraphic()];
for (const f of files) {
  const m = await sharp(f).metadata();
  console.log(`${f.slice(here.length + 1)}: ${m.width}x${m.height}, ${m.format}, ${m.channels} channels, alpha=${m.hasAlpha}`);
}
