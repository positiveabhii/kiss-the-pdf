import { describe, expect, it } from "vitest";
import { autoFontSize, escapeXml, placeholderLabel, placeholderSvg, svgDataUri } from "./img-placeholder";
import { fitFontSize, ogMetaTags, wrapText } from "./img-og";

const base = { width: 600, height: 400, bg: "#eeeeee", fg: "#333333", text: "", fontSize: 0, font: "Arial, sans-serif", weight: 700, border: false };

describe("placeholder", () => {
  it("defaults the label to W×H", () => {
    expect(placeholderLabel(base)).toBe("600×400");
    expect(placeholderLabel({ ...base, text: "  Hero " })).toBe("Hero");
  });
  it("auto font size fits width and height", () => {
    expect(autoFontSize(600, 400, "600×400")).toBe(114);
    expect(autoFontSize(728, 90, "728×90")).toBe(27);
    expect(autoFontSize(10, 10, "a very long label")).toBe(6);
  });
  it("builds SVG with escaped text and multiple lines", () => {
    const svg = placeholderSvg({ ...base, text: "A & <B>\nline 2", fontSize: 20 });
    expect(svg).toContain('width="600" height="400" viewBox="0 0 600 400"');
    expect(svg).toContain("A &amp; &lt;B&gt;");
    expect(svg.match(/<tspan/g)).toHaveLength(2);
    expect(svg).toContain('y="188"');
    expect(svg).toContain('y="212"');
  });
  it("data URI is URL-encoded and round-trips", () => {
    const svg = placeholderSvg(base);
    const uri = svgDataUri(svg);
    expect(uri.startsWith("data:image/svg+xml,<svg") || uri.startsWith("data:image/svg+xml,%3Csvg")).toBe(true);
    expect(uri).not.toContain('"');
    expect(decodeURIComponent(uri.slice(19)).replace(/'/g, '"')).toBe(svg);
  });
  it("escapes XML", () => expect(escapeXml(`"'`)).toBe("&quot;&apos;"));
});

describe("og helpers", () => {
  const measure = (s: string) => s.length * 10; // 10 px per character
  it("wraps words greedily", () => {
    expect(wrapText("the quick brown fox", 100, measure).lines).toEqual(["the quick", "brown fox"]);
  });
  it("breaks words longer than a line", () => {
    expect(wrapText("abcdefghijkl", 50, measure).lines).toEqual(["abcde", "fghij", "kl"]);
  });
  it("truncates with an ellipsis", () => {
    const r = wrapText("one two three four five six", 90, measure, 2);
    expect(r.truncated).toBe(true);
    expect(r.lines).toEqual(["one two", "three…"]);
  });
  it("fits the font size", () => {
    const at = (size: number) => (s: string) => s.length * size * 0.5;
    expect(fitFontSize("hello world", 300, 1, 80, 20, at)).toBe(54);
  });
  it("meta tags escape values and skip empty ones", () => {
    const m = ogMetaTags({ title: 'Say "hi"', description: "", url: "", image: "https://x.com/a.png", siteName: "" });
    expect(m).toContain('<meta property="og:title" content="Say &quot;hi&quot;">');
    expect(m).not.toContain("og:description");
    expect(m).toContain('<meta name="twitter:card" content="summary_large_image">');
  });
});
