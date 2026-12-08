import { describe, expect, it } from "vitest";
import { FONT_BY_SLUG } from "@/features/tools/fonts/catalog";
import { contrastRatio } from "./qr-core";
import { labelColor, segmentColor, WHEEL_THEMES } from "./wheel-themes";

describe("wheel themes", () => {
  it("ship at least 20 unique themes", () => {
    expect(WHEEL_THEMES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(WHEEL_THEMES.map((t) => t.id)).size).toBe(WHEEL_THEMES.length);
  });

  for (const t of WHEEL_THEMES) {
    it(`${t.id}: readable labels, visible pointer, bundled font`, () => {
      for (const c of t.colors) expect(contrastRatio(labelColor(c), c), `label on ${c}`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.fg, t.bg), "winner text").toBeGreaterThanOrEqual(4.5);
      // Pointer must stand out from the panel or from its own outline (WCAG 1.4.11: 3:1 for UI graphics).
      expect(Math.max(contrastRatio(t.pointerColor, t.bg), contrastRatio(t.pointerColor, t.pointerStroke)), "pointer").toBeGreaterThanOrEqual(3);
      expect(FONT_BY_SLUG.has(t.font), t.font).toBe(true);
    });

    it(`${t.id}: neighbouring segments never share a colour`, () => {
      for (const n of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13]) {
        const cols = Array.from({ length: n }, (_, i) => segmentColor(t, i, n));
        for (let i = 0; i < n; i++) {
          const next = cols[(i + 1) % n];
          if (n === 2 || new Set(t.colors).size < 2) continue;
          expect(cols[i] === next && (i + 1) % n !== i, `${n} segments, ${i}`).toBe(false);
        }
      }
    });
  }
});
