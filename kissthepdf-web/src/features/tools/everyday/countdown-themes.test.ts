import { describe, expect, it } from "vitest";
import { FONT_BY_SLUG } from "@/features/tools/fonts/catalog";
import { contrastRatio } from "./qr-core";
import { COUNTDOWN_THEMES, patternSvg } from "./countdown-themes";

describe("countdown themes", () => {
  it("ship at least 20 unique themes", () => {
    expect(COUNTDOWN_THEMES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(COUNTDOWN_THEMES.map((t) => t.id)).size).toBe(COUNTDOWN_THEMES.length);
  });

  for (const t of COUNTDOWN_THEMES) {
    it(`${t.id}: WCAG AA text and bundled fonts`, () => {
      for (const stop of t.stops) expect(contrastRatio(t.fg, stop), `title on ${stop}`).toBeGreaterThanOrEqual(4.5);
      const onBackground = t.tile === "outline" || t.tile === "minimal";
      const grounds = onBackground ? t.stops : [t.tileBg];
      for (const g of grounds) {
        expect(contrastRatio(t.tileFg, g), `numbers on ${g}`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t.tileLabel, g), `labels on ${g}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(FONT_BY_SLUG.has(t.font), t.font).toBe(true);
      expect(FONT_BY_SLUG.has(t.numFont), t.numFont).toBe(true);
    });
  }

  it("draws every pattern deterministically", () => {
    for (const t of COUNTDOWN_THEMES) {
      const a = patternSvg(t.pattern, t.patternColors);
      expect(a).toBe(patternSvg(t.pattern, t.patternColors));
      expect(a.startsWith("<svg")).toBe(true);
    }
  });
});
