// Copied from kissthepdf-web/src/features/tools/everyday/barcode-core.test.ts by scripts/sync-from-web.mjs (source sha256 a85594d32198).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { gs1CheckDigit, upceToUpca, validateBarcode } from "./barcode-core";

describe("GS1 check digits", () => {
  it("matches published examples", () => {
    expect(gs1CheckDigit("400638133393")).toBe(1); // EAN-13 4006381333931
    expect(gs1CheckDigit("03600029145")).toBe(2); // UPC-A 036000291452
    expect(gs1CheckDigit("9638507")).toBe(4); // EAN-8 96385074
    expect(gs1CheckDigit("1540014128876")).toBe(3); // ITF-14 15400141288763
  });
  it("expands UPC-E", () => {
    expect(upceToUpca("0425261")).toBe("04210000526"); // UPC-E 04252614 = UPC-A 042100005264
    expect(upceToUpca("01234565")).toBe("012345000065");
  });
});

describe("validateBarcode", () => {
  it("adds or checks the check digit", () => {
    expect(validateBarcode("EAN13", "400638133393")).toMatchObject({ ok: true, value: "4006381333931" });
    expect(validateBarcode("EAN13", "4006381333931")).toMatchObject({ ok: true });
    expect(validateBarcode("EAN13", "4006381333932")).toMatchObject({ ok: false, error: expect.stringMatching(/should be 1/) });
    expect(validateBarcode("EAN13", "12345")).toMatchObject({ ok: false });
    expect(validateBarcode("UPCE", "0425261")).toMatchObject({ ok: true, value: "04252614" });
  });
  it("checks character sets", () => {
    expect(validateBarcode("CODE39", "abc-1")).toMatchObject({ ok: true, value: "ABC-1" });
    expect(validateBarcode("CODE39", "a_b")).toMatchObject({ ok: false });
    expect(validateBarcode("CODE128", "héllo")).toMatchObject({ ok: false });
    expect(validateBarcode("codabar", "12345")).toMatchObject({ ok: true, value: "A12345A" });
    expect(validateBarcode("codabar", "A12345")).toMatchObject({ ok: false });
  });
});
