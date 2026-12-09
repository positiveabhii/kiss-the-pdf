import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { POST_TEMPLATES } from "./post-templates";
import { drawPost, LAYOUT_SET, type PostDesign } from "./tpl-visual-post";
import { fakeCtx } from "./tpl-visual-fake-ctx";
import { fontFiles, isFontKey, LIB_FONTS } from "./tpl-visual-fonts";
import { PATTERNS } from "./tpl-visual-patterns";
import { safeRect } from "./image-core";
import { SIZE_BY_ID } from "./platforms";
import { MEME_TEMPLATES } from "./meme-templates";
import { drawMeme, memeSize, MEME_LAYOUT_SET } from "./tpl-visual-meme";
import { AVATAR_TEMPLATES } from "./avatar-templates";
import { applyLook, drawAvatar } from "./tpl-visual-avatar";

const ROOT = resolve(__dirname, "../../../..");

/** WCAG relative luminance and contrast ratio for #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const AA = 4.5;
const design = (tp: (typeof POST_TEMPLATES)[number]): PostDesign => ({ layout: tp.layout, ...tp.sample, ...tp.style, focusX: 0.5, focusY: 0.5, scale: 1 });

describe("library fonts used by templates", () => {
  it("every font file exists", () => {
    for (const key of Object.keys(LIB_FONTS)) for (const f of fontFiles(key)) expect(existsSync(resolve(ROOT, "public", f.slice(1))), f).toBe(true);
  });
});

describe("post templates", () => {
  it("ship at least 30 with unique ids and known layouts, fonts and patterns", () => {
    expect(POST_TEMPLATES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(POST_TEMPLATES.map((x) => x.id)).size).toBe(POST_TEMPLATES.length);
    for (const tp of POST_TEMPLATES) {
      expect(LAYOUT_SET.has(tp.layout), tp.id).toBe(true);
      expect(isFontKey(tp.style.font) && isFontKey(tp.style.bodyFont), tp.id).toBe(true);
      expect((PATTERNS as readonly string[]).includes(tp.style.deco), tp.id).toBe(true);
      expect(tp.name && tp.group && tp.description, tp.id).toBeTruthy();
    }
  });

  for (const tp of POST_TEMPLATES) {
    it(`${tp.id} meets WCAG AA contrast`, () => {
      const st = tp.style;
      expect(contrast(st.accent, st.accentInk), "accent text").toBeGreaterThanOrEqual(AA);
      if (tp.layout === "card" || tp.layout === "review") expect(contrast(st.panel, st.panelInk), "panel text").toBeGreaterThanOrEqual(AA);
      if (tp.layout !== "band") {
        expect(contrast(st.bg, st.fg), "text on background").toBeGreaterThanOrEqual(AA);
        if (st.bgType === "gradient") expect(contrast(st.bg2, st.fg), "text on gradient end").toBeGreaterThanOrEqual(AA);
      }
    });
  }

  const sizes = ["instagram-portrait", "instagram-square", "instagram-story", "youtube-thumbnail", "linkedin-post", "x-post", "pinterest-pin", "tiktok-cover"];
  for (const tp of POST_TEMPLATES) {
    it(`${tp.id} keeps its text inside the safe area at every common size`, () => {
      for (const id of sizes) {
        const p = SIZE_BY_ID.get(id)!;
        const { ctx, hits } = fakeCtx();
        drawPost(ctx, p.width, p.height, design(tp), null, p);
        const safe = p.safe ? safeRect(p.width, p.height, p.safe) : { x: 0, y: 0, w: p.width, h: p.height };
        const firstWord = (tp.style.uppercase ? tp.sample.headline.toUpperCase() : tp.sample.headline).split(" ")[0];
        expect(hits.some((h) => h.text.includes(firstWord)), `${id}: headline drawn`).toBe(true);
        for (const h of hits) {
          const where = `${id}: "${h.text}" at ${Math.round(h.left)},${Math.round(h.top)}–${Math.round(h.right)},${Math.round(h.bottom)}`;
          expect(h.left, where).toBeGreaterThanOrEqual(safe.x - 2);
          expect(h.right, where).toBeLessThanOrEqual(safe.x + safe.w + 2);
          expect(h.top, where).toBeGreaterThanOrEqual(safe.y - 2);
          expect(h.bottom, where).toBeLessThanOrEqual(safe.y + safe.h + 2);
        }
      }
    });
  }
});

describe("meme templates", () => {
  it("ship at least 20 original layouts with unique ids", () => {
    expect(MEME_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(MEME_TEMPLATES.map((x) => x.id)).size).toBe(MEME_TEMPLATES.length);
    for (const tp of MEME_TEMPLATES) {
      expect(MEME_LAYOUT_SET.has(tp.layout), tp.id).toBe(true);
      expect(tp.style.font === "impact" || isFontKey(tp.style.font), tp.id).toBe(true);
      expect(tp.text.labels).toHaveLength(4);
    }
    // Every layout is offered by at least one template.
    for (const l of MEME_LAYOUT_SET) expect(MEME_TEMPLATES.some((x) => x.layout === l), l).toBe(true);
  });

  for (const tp of MEME_TEMPLATES) {
    it(`${tp.id} has readable text and draws without a picture`, () => {
      const s = tp.style;
      const outlinedText = tp.layout === "classic" || tp.layout === "grid4" || tp.layout === "subtitle";
      if (outlinedText) expect(contrast(s.fill, s.stroke), "text vs outline").toBeGreaterThanOrEqual(AA);
      if (tp.layout !== "classic" && tp.layout !== "subtitle") expect(contrast(s.bar, s.ink), "text on bar").toBeGreaterThanOrEqual(AA);
      if (tp.layout === "live") expect(contrast(s.patA, s.fill), "tag text").toBeGreaterThanOrEqual(AA);
      if (tp.layout === "post") expect(contrast(s.patA, s.bar), "avatar initial").toBeGreaterThanOrEqual(3);
      const { ctx, hits } = fakeCtx();
      const m = { layout: tp.layout, ...tp.text, ...s };
      const src = { imgs: [], blankW: 1080, blankH: 1080 };
      const size = memeSize(ctx, m, src);
      drawMeme(ctx, m, src);
      // Sticker text is drawn rotated, which the fake context does not record.
      if (tp.layout !== "sticker") expect(hits.length, "some text drawn").toBeGreaterThan(0);
      for (const h of hits) {
        expect(h.left, h.text).toBeGreaterThanOrEqual(-1);
        expect(h.right, h.text).toBeLessThanOrEqual(size.width + 1);
        expect(h.bottom, h.text).toBeLessThanOrEqual(size.height + 1);
      }
    });
  }
});

describe("profile picture templates", () => {
  it("ship at least 20 with unique ids", () => {
    expect(AVATAR_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(AVATAR_TEMPLATES.map((x) => x.id)).size).toBe(AVATAR_TEMPLATES.length);
  });
  for (const tp of AVATAR_TEMPLATES) {
    it(`${tp.id} banner text is readable and it draws`, () => {
      if (tp.style.bannerText) expect(contrast(tp.style.bannerBg, tp.style.bannerInk)).toBeGreaterThanOrEqual(AA);
      const { ctx } = fakeCtx();
      expect(() => drawAvatar(ctx, 600, null, { ...tp.style, shape: tp.style.shape ?? "circle", zoom: 1, focusX: 0.5, focusY: 0.5, transparent: true }, false)).not.toThrow();
    });
  }
  it("photo looks map pixels as expected", () => {
    const px = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]);
    applyLook(px, "duotone", "#000080", "#ffff00");
    expect([...px.slice(0, 3)]).toEqual([255, 255, 0]);
    expect([...px.slice(4, 7)]).toEqual([0, 0, 128]);
    const g = new Uint8ClampedArray([200, 100, 50, 255]);
    applyLook(g, "mono");
    expect(g[0]).toBe(g[1]);
    expect(g[1]).toBe(g[2]);
  });
});
