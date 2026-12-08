import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_TEMPLATES } from "./html-pdf-templates";
import { PLAY_TEMPLATES } from "./playground-templates";
import { buildPrintDocument, DEFAULT_PAGE, guessTitle, sanitizeHtmlString } from "./html-pdf-core";
import { buildDocument } from "./playground-core";

const PUBLIC = resolve(__dirname, "../../../../../public");

describe("HTML to PDF templates", () => {
  it("ships at least 22 templates with unique ids and groups", () => {
    expect(DOC_TEMPLATES.length).toBeGreaterThanOrEqual(22);
    expect(new Set(DOC_TEMPLATES.map((t) => t.id)).size).toBe(DOC_TEMPLATES.length);
    for (const t of DOC_TEMPLATES) expect(t.group && t.description, t.id).toBeTruthy();
  });

  it.each(DOC_TEMPLATES.map((t) => [t.id, t] as const))("%s survives the sanitiser unchanged and is self-contained", (_id, t) => {
    const s = sanitizeHtmlString(t.html);
    expect(s.removed).toEqual([]);
    expect(guessTitle(t.html)).not.toBe("document");
    // No network: only our own font files.
    expect(t.html).not.toMatch(/https?:\/\/(?!example\.com)/);
    for (const m of t.html.matchAll(/url\("(\/fonts\/[^"]+)"\)/g)) expect(existsSync(resolve(PUBLIC, "." + m[1])), m[1]).toBe(true);
    const doc = buildPrintDocument(s.html, { ...DEFAULT_PAGE, size: t.size, orientation: t.orientation, marginMm: t.marginMm }, t.name);
    expect(doc).toContain(`@page { size: ${t.size} ${t.orientation}; margin: ${t.marginMm}mm; }`);
  });

  it("includes an Indian GST invoice with rupee amounts and a font that draws ₹", () => {
    const inv = DOC_TEMPLATES.find((t) => t.id === "gst-invoice")!;
    expect(inv.html).toContain("₹");
    expect(inv.html).toMatch(/CGST/);
    expect(inv.html).toContain("/fonts/NotoSans-Regular.ttf");
  });
});

describe("playground templates", () => {
  it("ships at least 22 templates with unique ids", () => {
    expect(PLAY_TEMPLATES.length).toBeGreaterThanOrEqual(22);
    expect(new Set(PLAY_TEMPLATES.map((t) => t.id)).size).toBe(PLAY_TEMPLATES.length);
  });

  it.each(PLAY_TEMPLATES.map((t) => [t.id, t] as const))("%s is self-contained and its script parses", (_id, t) => {
    expect(t.html.trim()).not.toBe("");
    expect(`${t.html}${t.css}${t.js}`).not.toMatch(/<script\s+src|@import|https?:\/\/(?!example\.com)/);
    expect(() => new Function(t.js)).not.toThrow();
    expect(buildDocument(t, { withBridge: false })).toContain("<!doctype html>");
  });
});
