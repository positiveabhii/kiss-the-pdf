import QRCode from "qrcode";
import jsQR from "jsqr";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./qr-core";
import { buildQr, filledFrame, modelToSvg, rasterise } from "./qr-styles";
import { QR_DESIGNS } from "./qr-templates";

const decode = (payload: string, design: (typeof QR_DESIGNS)[number], ecc: "M" | "H" = "M", logoFraction = 0, scale = 6) => {
  const qr = QRCode.create(payload, { errorCorrectionLevel: ecc });
  const n = qr.modules.size;
  const model = buildQr(n, (r, c) => !!qr.modules.get(r, c), design.look, { margin: 4, logoFraction, idPrefix: design.id });
  const img = rasterise(model, scale);
  return { model, result: jsQR(img.data, img.width, img.height) };
};

describe("QR designs", () => {
  it("ship at least 20 unique designs", () => {
    expect(QR_DESIGNS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(QR_DESIGNS.map((d) => d.id)).size).toBe(QR_DESIGNS.length);
    for (const d of QR_DESIGNS) expect(d.description && d.group, d.id).toBeTruthy();
  });

  for (const d of QR_DESIGNS) {
    it(`${d.id}: dark-on-light contrast and readable caption`, () => {
      const { look } = d;
      expect(contrastRatio(look.dark, look.light), "modules").toBeGreaterThanOrEqual(4.5);
      if (look.dark2) expect(contrastRatio(look.dark2, look.light), "gradient end").toBeGreaterThanOrEqual(4.5);
      if (look.eye) expect(contrastRatio(look.eye, look.light), "eyes").toBeGreaterThanOrEqual(4.5);
      // Dark modules must really be the darker colour (inverted codes fail on older scanners).
      expect(contrastRatio(look.dark, "#000000")).toBeLessThan(contrastRatio(look.light, "#000000"));
      if (look.caption) {
        const [fg, bg] = filledFrame(look.frame) ? [look.frameText, look.frameColor] : [look.frameColor, look.light];
        expect(contrastRatio(fg, bg), "caption").toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${d.id}: scans a URL and a contact card`, () => {
      const url = "https://kissthepdf.com/qr-code-generator?ref=menu";
      expect(decode(url, d).result?.data).toBe(url);
      const card = "BEGIN:VCARD\nVERSION:3.0\nN:Rao;Asha;;;\nFN:Asha Rao\nORG:Example Studio\nTEL;TYPE=CELL:+91 98123 45678\nEMAIL:asha@example.com\nEND:VCARD";
      expect(decode(card, d).result?.data).toBe(card);
    });
  }

  it("still scans with a centre logo hole at error correction H", () => {
    for (const d of QR_DESIGNS.filter((_, i) => i % 3 === 0)) {
      const url = "https://example.com/menu";
      expect(decode(url, d, "H", 0.22).result?.data, d.id).toBe(url);
    }
  });

  it("frames add room for the caption and keep the code square", () => {
    const d = QR_DESIGNS.find((x) => x.id === "scan-me")!;
    const { model } = decode("hello", d);
    expect(model.height).toBeGreaterThan(model.width);
    expect(model.texts[0].text).toBe("SCAN ME");
    const svg = modelToSvg(model, "t");
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 [\d.]+ [\d.]+"/);
    expect(svg).toContain(">SCAN ME</text>");
  });

  it("escapes captions and namespaces gradient ids", () => {
    const d = QR_DESIGNS.find((x) => x.id === "get-the-app")!;
    const qr = QRCode.create("x", { errorCorrectionLevel: "M" });
    const model = buildQr(qr.modules.size, (r, c) => !!qr.modules.get(r, c), { ...d.look, caption: "A<B & \"C\"" }, { margin: 4, idPrefix: "p1" });
    const svg = modelToSvg(model, "p1");
    expect(svg).toContain("A&lt;B &amp; &quot;C&quot;");
    expect(svg).toContain('id="p1-g"');
    expect(svg).toContain("url(#p1-g)");
  });
});
