// Copied from kissthepdf-web/src/features/tools/everyday/qr-core.test.ts by scripts/sync-from-web.mjs (source sha256 11d8b31c9a9b).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import QRCode from "qrcode";
import { describe, expect, it } from "vitest";
import { contrastRatio, eventPayload, parseQrPayload, qrSvg, upiPayload, vcardPayload, wifiPayload } from "./qr-core";

const blankCard = { firstName: "", lastName: "", org: "", title: "", phone: "", mobile: "", email: "", website: "", street: "", city: "", region: "", postcode: "", country: "", note: "" };

describe("payload builders", () => {
  it("escapes Wi-Fi fields", () => {
    expect(wifiPayload({ ssid: 'Cafe;"Guest"', password: "pa:ss\\word", security: "WPA", hidden: true })).toBe('WIFI:T:WPA;S:Cafe\\;\\"Guest\\";P:pa\\:ss\\\\word;H:true;;');
    expect(wifiPayload({ ssid: "Open", password: "", security: "nopass", hidden: false })).toBe("WIFI:T:nopass;S:Open;;");
    expect(() => wifiPayload({ ssid: "x", password: "short", security: "WPA", hidden: false })).toThrow(/8 characters/);
  });
  it("builds UPI links", () => {
    expect(upiPayload({ vpa: "shop@okicici", name: "Asha Stores", amount: "150", note: "Order 42" })).toBe("upi://pay?pa=shop@okicici&pn=Asha%20Stores&am=150.00&cu=INR&tn=Order%2042");
    expect(() => upiPayload({ vpa: "not-a-vpa", name: "x", amount: "", note: "" })).toThrow(/UPI ID/);
  });
  it("builds a vCard", () => {
    const v = vcardPayload({ ...blankCard, firstName: "Asha", lastName: "Rao", org: "KissThePDF; Inc", mobile: "+91 98123 45678", email: "asha@example.com" });
    expect(v).toContain("N:Rao;Asha;;;");
    expect(v).toContain("FN:Asha Rao");
    expect(v).toContain("ORG:KissThePDF\\; Inc");
    expect(v).toContain("TEL;TYPE=CELL:+91 98123 45678");
  });
  it("builds an all-day event", () => {
    const e = eventPayload({ title: "Launch", location: "", start: "2026-12-24", end: "2026-12-25", allDay: true, description: "" });
    expect(e).toContain("DTSTART;VALUE=DATE:20261224");
    expect(e).toContain("DTEND;VALUE=DATE:20261226");
  });
});

describe("parseQrPayload", () => {
  it("round-trips Wi-Fi", () => {
    const p = parseQrPayload(wifiPayload({ ssid: "My;Net", password: "secret:123", security: "WPA", hidden: false }));
    expect(p).toEqual({ kind: "wifi", ssid: "My;Net", password: "secret:123", security: "WPA", hidden: false });
  });
  it("round-trips a vCard", () => {
    const p = parseQrPayload(vcardPayload({ ...blankCard, firstName: "Ben", lastName: "Lee", mobile: "123", email: "b@x.io", city: "Pune" }));
    expect(p).toMatchObject({ kind: "contact", name: "Ben Lee", phones: ["123"], emails: ["b@x.io"], address: "Pune" });
  });
  it("recognises other types", () => {
    expect(parseQrPayload("https://kissthepdf.com")).toEqual({ kind: "url", url: "https://kissthepdf.com" });
    expect(parseQrPayload("SMSTO:+911234:hi there")).toMatchObject({ kind: "sms", number: "+911234", message: "hi there" });
    expect(parseQrPayload("geo:12.97,77.59")).toMatchObject({ kind: "geo", lat: 12.97, lng: 77.59 });
    expect(parseQrPayload("upi://pay?pa=a@ybl&pn=A&am=10.00&cu=INR")).toMatchObject({ kind: "upi", vpa: "a@ybl", amount: "10.00" });
    expect(parseQrPayload("mailto:x@y.com?subject=Hi")).toMatchObject({ kind: "email", to: "x@y.com", subject: "Hi" });
    expect(parseQrPayload("MECARD:N:Rao,Asha;TEL:123;;")).toMatchObject({ kind: "contact", name: "Asha Rao", phones: ["123"] });
    expect(parseQrPayload("hello")).toEqual({ kind: "text", text: "hello" });
  });
});

describe("qrSvg", () => {
  it("renders the matrix with quiet zone and an optional hole", () => {
    const qr = QRCode.create("https://kissthepdf.com", { errorCorrectionLevel: "H" });
    const size = qr.modules.size;
    const get = (r: number, c: number) => !!qr.modules.get(r, c);
    const svg = qrSvg(size, get, { dark: "#000000", light: "#ffffff", margin: 4, shape: "square", logoFraction: 0 });
    expect(svg).toContain(`viewBox="0 0 ${size + 8} ${size + 8}"`);
    const darkCount = Array.from({ length: size * size }, (_, i) => get(Math.floor(i / size), i % size)).filter(Boolean).length;
    expect(svg.match(/h1v1h-1z/g)).toHaveLength(darkCount);
    const withHole = qrSvg(size, get, { dark: "#000000", light: "#ffffff", margin: 4, shape: "square", logoFraction: 0.2 }, { href: "data:x", aspect: 1 });
    expect(withHole.match(/h1v1h-1z/g)!.length).toBeLessThan(darkCount);
    expect(withHole).toContain("<image");
  });
  it("measures contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrastRatio("#777777", "#888888")).toBeLessThan(1.5);
  });
});
