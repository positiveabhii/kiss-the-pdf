import { describe, expect, it } from "vitest";
import { buildPrintDocument, DEFAULT_PAGE, guessTitle, isDangerousUrl, pageCss, pageSizeMm, previewCsp, sanitizeHtmlString } from "./html-pdf-core";

describe("isDangerousUrl", () => {
  it("flags script URLs, including obfuscated ones", () => {
    expect(isDangerousUrl("javascript:alert(1)")).toBe(true);
    expect(isDangerousUrl(" JaVa\tScRipt:alert(1)")).toBe(true);
    expect(isDangerousUrl("vbscript:x")).toBe(true);
    expect(isDangerousUrl("data:text/html,<script>")).toBe(true);
  });
  it("allows normal and image data URLs", () => {
    expect(isDangerousUrl("https://example.com")).toBe(false);
    expect(isDangerousUrl("/page#top")).toBe(false);
    expect(isDangerousUrl("data:image/png;base64,AAAA")).toBe(false);
  });
});

describe("sanitizeHtmlString", () => {
  it("removes scripts, frames and embeds with their content", () => {
    const r = sanitizeHtmlString('<p>a</p><script>alert(1)</script><iframe src="x"></iframe><object data="y"></object><embed src="z"><p>b</p>');
    expect(r.html).toBe("<p>a</p><p>b</p>");
    expect(r.removed).toEqual(expect.arrayContaining(["<script>", "<iframe>", "<object>", "<embed>"]));
  });
  it("strips event handlers in every quoting style", () => {
    const r = sanitizeHtmlString(`<img src="a.png" onerror="x()" ONLOAD='y()' onclick=z()><div onmouseover = "q">t</div>`);
    expect(r.html).toBe('<img src="a.png"><div>t</div>');
    expect(r.removed).toContain("4 × event handler attribute");
  });
  it("neutralises javascript: links, including entity-encoded colons", () => {
    expect(sanitizeHtmlString('<a href="javascript:alert(1)">x</a>').html).toBe('<a href="#">x</a>');
    expect(sanitizeHtmlString("<a href='javascript&#58;alert(1)'>x</a>").html).toBe('<a href="#">x</a>');
    expect(sanitizeHtmlString('<a href="https://ok.example/">x</a>').html).toBe('<a href="https://ok.example/">x</a>');
  });
  it("removes meta refresh and keeps styles", () => {
    const r = sanitizeHtmlString('<meta http-equiv="refresh" content="0;url=x"><style>p{color:red}</style><p>hi</p>');
    expect(r.html).toBe("<style>p{color:red}</style><p>hi</p>");
  });
  it("leaves safe HTML untouched", () => {
    const safe = '<h1 class="t">Title</h1><table><tr><td data-x="1">€ 1</td></tr></table>';
    expect(sanitizeHtmlString(safe)).toEqual({ html: safe, removed: [] });
  });
});

describe("page setup", () => {
  it("builds the @page rule", () => {
    expect(pageCss({ ...DEFAULT_PAGE, size: "Letter", orientation: "landscape", marginMm: 10 })).toContain("@page { size: Letter landscape; margin: 10mm; }");
    expect(pageCss({ ...DEFAULT_PAGE, marginMm: 999 })).toContain("margin: 50mm");
  });
  it("swaps dimensions for landscape", () => {
    expect(pageSizeMm("A4", "portrait")).toEqual([210, 297]);
    expect(pageSizeMm("A4", "landscape")).toEqual([297, 210]);
  });
  it("blocks scripts and, by default, remote assets", () => {
    expect(previewCsp(false)).toContain("script-src 'none'");
    expect(previewCsp(false)).not.toContain("https:");
    expect(previewCsp(true)).toContain("img-src data: blob: https: http:");
  });
});

describe("buildPrintDocument", () => {
  it("wraps fragments in a full document", () => {
    const doc = buildPrintDocument("<p>x</p>", DEFAULT_PAGE, "Report");
    expect(doc.startsWith("<!doctype html>")).toBe(true);
    expect(doc).toContain("<title>Report</title>");
    expect(doc).toContain("<body><p>x</p></body>");
  });
  it("injects into an existing head", () => {
    const doc = buildPrintDocument('<html lang="en"><head><title>A</title></head><body>b</body></html>', DEFAULT_PAGE);
    expect(doc).toMatch(/^<html lang="en"><head><meta charset="utf-8">/);
  });
  it("guesses the title", () => {
    expect(guessTitle("<title>  Q3\n report </title>")).toBe("Q3 report");
    expect(guessTitle("<p>none</p>")).toBe("document");
  });
});
