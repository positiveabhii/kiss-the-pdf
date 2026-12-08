// Copied from kissthepdf-web/src/features/tools/text/lines.test.ts by scripts/sync-from-web.mjs (source sha256 31254c487189).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { cleanText, DEFAULT_CLEAN, presetOptions } from "./clean-core";
import { htmlToText, parseHtml } from "./html-parse";
import { sortLines, DEFAULT_SORT, leadingNumber, shuffle } from "./sort-core";
import { extract, numberStats, domains, trimUrl } from "./extract-core";
import { replaceAll, DEFAULT_REPLACE_OPTIONS, matchCase, previewMatches, buildPattern } from "./replace-core";
import { addLineNumbers, removeLineNumbers, DEFAULT_LINE_NUMBERS } from "./lines-core";

describe("text cleaner", () => {
  it("removes duplicate lines keeping the first copy, and blank lines", () => {
    const o = presetOptions("remove-duplicates");
    const r = cleanText("apple\n banana\napple\nBanana\n\nbanana", o);
    expect(r.output).toBe("apple\nbanana\nBanana\n");
    expect(r.changes.join()).toContain("2 duplicate lines removed");
    expect(cleanText("a\nA", { ...o, dedupeIgnoreCase: true }).output).toBe("a");
  });

  it("removes empty lines or collapses them", () => {
    expect(cleanText("a\n\n\n b\n \n", presetOptions("remove-empty")).output).toBe("a\n b");
    expect(cleanText("\n\na\n\n\n\nb\n\n", { ...DEFAULT_CLEAN, empty: "collapse" }).output).toBe("a\n\nb");
  });

  it("collapses extra spaces and trims", () => {
    expect(cleanText("  hello    world \t again  ", presetOptions("remove-spaces")).output).toBe("hello world again");
  });

  it("joins lines inside paragraphs but keeps paragraph breaks", () => {
    const r = cleanText("This is a\nbroken line.\n\nSecond\npara", presetOptions("remove-line-breaks"));
    expect(r.output).toBe("This is a broken line.\n\nSecond para");
    expect(cleanText("a\nb\n\nc", { ...DEFAULT_CLEAN, join: "all", joinWith: ", " }).output).toBe("a, b, c");
    expect(cleanText("a\nb", { ...DEFAULT_CLEAN, join: "all", joinWith: "\\t" }).output).toBe("a\tb");
  });

  it("straightens quotes and typography, removes invisible characters and NBSP", () => {
    const r = cleanText("“Hello” it’s—fine… ​ok now", presetOptions("smart-quotes"));
    expect(r.output).toBe('"Hello" it\'s--fine... ok now');
  });

  it("strips HTML to readable text", () => {
    const r = cleanText("<p>Hello <b>world</b> &amp; friends</p><ul><li>One</li><li>Two</li></ul><script>alert(1)</script>", presetOptions("strip-html"));
    expect(r.output).toBe("Hello world & friends\n\n- One\n- Two");
  });
});

describe("html parsing", () => {
  it("handles implied end tags, entities and raw text", () => {
    const root = parseHtml("<ul><li>a<li>b</ul><p>x &lt; y<p>z");
    expect(root.children.length).toBe(3);
    expect(htmlToText("<table><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></table>")).toBe("a\tb\nc\td");
    expect(htmlToText("line<br>break &eacute;")).toBe("line\nbreak é");
    expect(htmlToText('<a href="https://x.dev">site</a>', { keepLinks: true })).toBe("site (https://x.dev)");
    expect(htmlToText("<pre>  keep\n   spaces</pre>")).toBe("keep\n   spaces".replace(/^/, "  ").trim());
  });
});

describe("sort lines", () => {
  it("sorts alphabetically, case-insensitive by default", () => {
    expect(sortLines("banana\nApple\ncherry", DEFAULT_SORT).output).toBe("Apple\nbanana\ncherry");
    expect(sortLines("banana\nApple\ncherry", { ...DEFAULT_SORT, descending: true }).output).toBe("cherry\nbanana\nApple");
  });
  it("natural, length, numeric and reverse", () => {
    expect(sortLines("file10\nfile2\nfile1", { ...DEFAULT_SORT, mode: "natural" }).output).toBe("file1\nfile2\nfile10");
    expect(sortLines("ccc\na\nbb", { ...DEFAULT_SORT, mode: "length" }).output).toBe("a\nbb\nccc");
    expect(sortLines("x 10\nno number\ny -2\nz 1,000.5", { ...DEFAULT_SORT, mode: "numeric" }).output).toBe("y -2\nx 10\nz 1,000.5\nno number");
    expect(sortLines("1\n2\n3", { ...DEFAULT_SORT, mode: "reverse" }).output).toBe("3\n2\n1");
    expect(leadingNumber("v 1e3")).toBe(1000);
  });
  it("ignores articles, removes duplicates and empties", () => {
    const r = sortLines("The Zoo\nan Apple\nb\n\nb", { ...DEFAULT_SORT, ignoreArticles: true, dedupe: true });
    expect(r.output).toBe("an Apple\nb\nThe Zoo");
    expect(r.removed).toBe(2);
  });
  it("shuffles with every item kept", () => {
    const seq = [0, 0, 0];
    expect(shuffle([1, 2, 3, 4], () => seq.shift() ?? 0)).toEqual([2, 3, 4, 1]);
    const s = sortLines("a\nb\nc\nd", { ...DEFAULT_SORT, mode: "shuffle" }).output.split("\n").sort();
    expect(s).toEqual(["a", "b", "c", "d"]);
  });
});

describe("extractor", () => {
  const text = `Mail Ann@Example.com or bob.smith+news@mail.co.uk, not @handle. See https://example.com/a(b) and www.test.org/page.
Call +91 98765 43210 or (555) 123-4567; on 2024-01-05 pay $1,234.50 and 12% of -3.5. #Launch #2024 #new_feature @kiss_pdf 192.168.1.1 999.1.1.1`;
  const o = { unique: true, sort: false, ignoreCase: true };
  it("finds emails and links", () => {
    expect(extract(text, "emails", o).items.map((i) => i.value)).toEqual(["ann@example.com", "bob.smith+news@mail.co.uk"]);
    expect(extract(text, "urls", o).items.map((i) => i.value)).toEqual(["https://example.com/a(b)", "www.test.org/page"]);
    expect(trimUrl("https://x.com/page).")).toBe("https://x.com/page");
  });
  it("finds phones, numbers, hashtags, mentions and IPs", () => {
    expect(extract(text, "phones", o).items.map((i) => i.value)).toEqual(["+91 98765 43210", "(555) 123-4567"]);
    const nums = extract(text, "numbers", { ...o, unique: false }).items.map((i) => i.value);
    expect(nums).toContain("1,234.50");
    expect(nums).toContain("12%");
    expect(nums).toContain("-3.5");
    expect(extract(text, "hashtags", o).items.map((i) => i.value)).toEqual(["#launch", "#new_feature"]);
    expect(extract(text, "mentions", o).items.map((i) => i.value)).toEqual(["@handle", "@kiss_pdf"]);
    expect(extract(text, "ips", o).items.map((i) => i.value)).toEqual(["192.168.1.1"]);
  });
  it("counts duplicates and computes stats and domains", () => {
    const r = extract("a@x.com A@X.com b@y.org", "emails", o);
    expect(r.items).toEqual([{ value: "a@x.com", count: 2 }, { value: "b@y.org", count: 1 }]);
    expect(numberStats(["1,000", "2", "-3"])).toEqual({ count: 3, sum: 999, min: -3, max: 1000, mean: 333 });
    expect(domains(["https://www.a.com/x", "http://a.com", "www.b.io"], "urls")).toEqual([{ value: "a.com", count: 2 }, { value: "b.io", count: 1 }]);
  });
});

describe("find and replace", () => {
  it("replaces plain text, case-insensitive by default, literal $", () => {
    const r = replaceAll("Cat cat CAT category", [{ id: 1, find: "cat", replace: "$1 dog" }], DEFAULT_REPLACE_OPTIONS);
    expect(r.output).toBe("$1 dog $1 dog $1 dog $1 dogegory");
    expect(r.total).toBe(4);
  });
  it("whole word and preserve case", () => {
    const r = replaceAll("Cat cat CAT category", [{ id: 1, find: "cat", replace: "dog" }], { ...DEFAULT_REPLACE_OPTIONS, wholeWord: true, preserveCase: true });
    expect(r.output).toBe("Dog dog DOG category");
    expect(matchCase("Hello", "world")).toBe("World");
  });
  it("regex with groups, named groups and \\n", () => {
    const o = { ...DEFAULT_REPLACE_OPTIONS, regex: true, caseSensitive: true };
    expect(replaceAll("2024-01-05", [{ id: 1, find: "(\\d+)-(\\d+)-(?<d>\\d+)", replace: "$<d>/$2/$1" }], o).output).toBe("05/01/2024");
    expect(replaceAll("a,b", [{ id: 1, find: ",", replace: "\\n" }], o).output).toBe("a\nb");
  });
  it("applies rules in order and reports bad patterns", () => {
    const r = replaceAll("a b", [{ id: 1, find: "a", replace: "b" }, { id: 2, find: "(", replace: "" }, { id: 3, find: "b", replace: "c" }], { ...DEFAULT_REPLACE_OPTIONS, regex: true });
    expect(r.output).toBe("c c");
    expect(r.results[1].error).toMatch(/Invalid pattern/);
    expect(() => buildPattern("(", { ...DEFAULT_REPLACE_OPTIONS, regex: true })).toThrow();
  });
  it("previews matches with context and line numbers", () => {
    const p = previewMatches("one\ntwo one", "one", DEFAULT_REPLACE_OPTIONS);
    expect(p.map((m) => m.line)).toEqual([1, 2]);
    expect(p[1].before).toBe("two ");
  });
});

describe("line numbers", () => {
  it("adds numbers with padding, start, step and skip-empty", () => {
    expect(addLineNumbers("a\nb", DEFAULT_LINE_NUMBERS)).toBe("1. a\n2. b");
    const many = Array.from({ length: 10 }, (_, i) => `l${i}`).join("\n");
    expect(addLineNumbers(many, { ...DEFAULT_LINE_NUMBERS, pad: "zeros" }).split("\n")[0]).toBe("01. l0");
    expect(addLineNumbers("a\n\nb", { ...DEFAULT_LINE_NUMBERS, skipEmpty: true, start: 10, step: 10, format: "custom", template: "[#] " })).toBe("[10] a\n\n[20] b");
  });
  it("removes numbers in common formats without eating real text", () => {
    expect(removeLineNumbers("1. a\n2) b\n[3] c\n4: d\n5 | e\n6\tf").output).toBe("a\nb\nc\nd\ne\nf");
    expect(removeLineNumbers("2024 was good\n3.5 kg of rice").output).toBe("2024 was good\n3.5 kg of rice");
    expect(removeLineNumbers("1  alpha\n2  beta\n3  gamma").output).toBe("alpha\nbeta\ngamma");
  });
});

describe("number extraction edge cases", () => {
  it("skips IP addresses and version numbers", () => {
    const o = { unique: false, sort: false, ignoreCase: true };
    expect(extract("server 10.0.0.12 v1.2.3 costs 4.50.", "numbers", o).items.map((i) => i.value)).toEqual(["4.50"]);
  });
});
