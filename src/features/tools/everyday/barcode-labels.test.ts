import { describe, expect, it } from "vitest";
import { contrastRatio } from "./qr-core";
import { FIELD_ORDER, fittedBarHeight, LABEL_TEMPLATES, labelSvg, mergeFields, newInfo, parseBarcodeSvg } from "./barcode-labels";

const samples = (t: (typeof LABEL_TEMPLATES)[number]) => Object.fromEntries(FIELD_ORDER.map((f) => [f, t.fields[f]?.sample ?? ""]));
// A Code 128 drawing like jsbarcode's: 199 modules at 2 px plus a 10 px margin, 90 px bars and digits underneath.
const ART = { inner: '<rect width="418" height="142" fill="#ffffff"/><g fill="#000000"><rect x="10" y="10" width="4" height="90"/></g>', w: 418, h: 142 };

describe("barcode label templates", () => {
  it("ship at least 20 unique layouts", () => {
    expect(LABEL_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(LABEL_TEMPLATES.map((t) => t.id)).size).toBe(LABEL_TEMPLATES.length);
  });

  for (const t of LABEL_TEMPLATES) {
    it(`${t.id}: readable text and a scannable barcode area`, () => {
      expect(contrastRatio(t.fg, t.bg), "text").toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.accentText, t.accent), "accent text").toBeGreaterThanOrEqual(4.5);
      expect(Object.keys(t.fields).length).toBeGreaterThan(0);

      const info = newInfo();
      labelSvg(t, samples(t), null, info);
      const fitted = { ...ART, h: fittedBarHeight(info, ART, 90) + (ART.h - 90) };
      const svg = labelSvg(t, samples(t), fitted, info);
      // The barcode sits on a white panel, inside the label, at a printable size.
      expect(svg).toContain('fill="#ffffff"');
      expect(info.barcodeW).toBeGreaterThan(12);
      expect(info.barcodeH).toBeGreaterThan(5);
      expect(info.barcodeW).toBeLessThanOrEqual(Math.max(t.w, t.h));
      // Narrowest bar (X-dimension) for a 13-character Code 128 value.
      expect((info.barcodeW / ART.w) * 2, "bar width in mm").toBeGreaterThanOrEqual(0.12);
      expect(svg).toMatch(new RegExp(`^<svg xmlns="http://www.w3.org/2000/svg" width="${t.w}mm" height="${t.h}mm"`));
    });
  }

  it("fills the box: the fitted barcode uses the full box width", () => {
    const t = LABEL_TEMPLATES.find((x) => x.id === "product-label")!;
    const info = newInfo();
    labelSvg(t, samples(t), null, info);
    const h = fittedBarHeight(info, ART, 90);
    labelSvg(t, samples(t), { ...ART, h: h + ART.h - 90 }, info);
    expect(info.barcodeW).toBeCloseTo(info.boxW, 0);
  });

  it("escapes text", () => {
    const t = LABEL_TEMPLATES[0];
    expect(labelSvg(t, { title: 'A&B <"x">' }, null)).toContain("A&amp;B &lt;&quot;x&quot;&gt;");
  });

  it("keeps typed text and swaps sample text when the layout changes", () => {
    const a = LABEL_TEMPLATES.find((x) => x.id === "product-label")!;
    const b = LABEL_TEMPLATES.find((x) => x.id === "shelf-tag")!;
    const start = mergeFields(a, {});
    expect(start.title).toBe(a.fields.title!.sample);
    const next = mergeFields(b, { ...start, subtitle: "My own variant" });
    expect(next.title).toBe(b.fields.title!.sample);
    expect(next.subtitle).toBe("My own variant");
  });

  it("reads jsbarcode SVG output", () => {
    const art = parseBarcodeSvg('<svg width="418px" height="142px" x="0px" y="0px" viewBox="0 0 418 142" xmlns="http://www.w3.org/2000/svg"><rect/></svg>');
    expect(art).toEqual({ inner: "<rect/>", w: 418, h: 142 });
    expect(parseBarcodeSvg('<svg width="200" height="80"><g/></svg>')).toEqual({ inner: "<g/>", w: 200, h: 80 });
  });
});
