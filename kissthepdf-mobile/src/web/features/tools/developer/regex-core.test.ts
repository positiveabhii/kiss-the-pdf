// Copied from kissthepdf-web/src/features/tools/developer/regex-core.test.ts by scripts/sync-from-web.mjs (source sha256 523cbc4aedec).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  compileRegex,
  countGroups,
  escapeRegex,
  extractMatches,
  findMatches,
  formatValues,
  groupNamesByNumber,
  normalizeFlags,
  parseRegexLiteral,
  patternSnippet,
  pyString,
  RegexSyntaxError,
  replaceWith,
  splitText,
  toCsv,
  unescapeRegex,
  type ExtractOptions,
  type SplitOptions,
} from "./regex-core";

describe("parseRegexLiteral", () => {
  it("splits /pattern/flags", () => {
    expect(parseRegexLiteral("/a+b/gi")).toEqual({ source: "a+b", flags: "gi" });
    expect(parseRegexLiteral("/a\\/b/")).toEqual({ source: "a\\/b", flags: "" });
    expect(parseRegexLiteral("a+b")).toBeNull();
    expect(parseRegexLiteral("/a/x")).toBeNull();
  });
  it("normalizes flag order", () => {
    expect(normalizeFlags("yigg")).toBe("giy");
  });
});

describe("compileRegex", () => {
  it("explains common errors in plain words", () => {
    const cases: [string, string, RegExp][] = [
      ["(abc", "", /never closed/],
      ["abc)", "", /without an opening/],
      ["*abc", "", /nothing before it/],
      ["[abc", "", /never closed/],
      ["a{5,2}", "", /must not be larger/],
      ["[z-a]", "", /backwards/],
      ["\\a", "u", /backslash escape/],
      ["(?i)abc", "", /Inline flags/],
      ["\\p{Nope}", "u", /property name/],
    ];
    for (const [src, flags, help] of cases) {
      try {
        compileRegex(src, flags);
        throw new Error(`expected ${src} to fail`);
      } catch (e) {
        expect(e).toBeInstanceOf(RegexSyntaxError);
        expect((e as Error).message).toMatch(help);
      }
    }
  });
  it("rejects u with v", () => {
    expect(() => compileRegex("a", "uv")).toThrow(/u and v/);
  });
});

describe("groups", () => {
  it("counts and names capture groups in engine order", () => {
    const src = "(?<year>\\d{4})-(\\d{2})(?:-(?<day>\\d{2}))?(?=x)(?<!y)[(]";
    expect(countGroups(src, "")).toBe(3);
    expect(groupNamesByNumber(src, "")).toEqual([undefined, "year", undefined, "day"]);
  });
});

describe("findMatches", () => {
  it("returns the first match without g", () => {
    const { matches } = findMatches("\\d+", "", "a1 b22 c333");
    expect(matches.map((m) => m.text)).toEqual(["1"]);
  });
  it("returns all matches with g, plus group ranges", () => {
    const { matches } = findMatches("(\\w)(\\d+)", "g", "a1 b22 c333");
    expect(matches.map((m) => [m.index, m.text, m.groups[1], m.groups[2]])).toEqual([
      [0, "a1", "a", "1"],
      [3, "b22", "b", "22"],
      [7, "c333", "c", "333"],
    ]);
    expect(matches[1].groupRanges[2]).toEqual([4, 6]);
  });
  it("does not loop forever on empty matches", () => {
    expect(findMatches("x*", "g", "abc").matches).toHaveLength(4);
    // In u mode an empty match steps over a whole surrogate pair.
    expect(findMatches("", "gu", "a\u{1F600}b").matches.map((m) => m.index)).toEqual([0, 1, 3, 4]);
  });
  it("caps the number of matches", () => {
    const r = findMatches(".", "gs", "abcdef", 3);
    expect(r.matches).toHaveLength(3);
    expect(r.truncated).toBe(true);
  });
  it("respects sticky", () => {
    expect(findMatches("a", "gy", "aab a").matches).toHaveLength(2);
  });
});

describe("replaceWith", () => {
  it("supports $1, $<name>, $& and $$", () => {
    expect(replaceWith("(?<y>\\d{4})-(\\d{2})", "g", "2024-05 and 1999-12", "$2/$<y> [$&] $$").output).toBe(
      "05/2024 [2024-05] $ and 12/1999 [1999-12] $"
    );
    expect(replaceWith("o", "g", "foo boo", "0").count).toBe(4);
    expect(replaceWith("o", "", "foo", "0")).toEqual({ output: "f0o", count: 1 });
  });
});

describe("escapeRegex", () => {
  const nasty = "a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o/p-q";
  it("escapes for JavaScript so the regex matches the literal text", () => {
    const escaped = escapeRegex(nasty, "js");
    expect(new RegExp(`^${escaped}$`).test(nasty)).toBe(true);
    expect(new RegExp(`^${escaped}$`, "u").test(nasty)).toBe(true);
    expect(escaped).toBe("a\\.b\\*c\\+d\\?e\\^f\\$g\\{h\\}i\\(j\\)k\\|l\\[m\\]n\\\\o\\/p-q");
  });
  it("matches Python re.escape (3.7+)", () => {
    expect(escapeRegex("http://www.python.org", "python")).toBe("http://www\\.python\\.org");
    expect(escapeRegex("a-b c#d&e~", "python")).toBe("a\\-b\\ c\\#d\\&e\\~");
  });
  it("escapes POSIX ERE and character-class content", () => {
    expect(escapeRegex("1+1=2?", "posix")).toBe("1\\+1=2\\?");
    const cls = escapeRegex("a-z]^\\", "class");
    expect(cls).toBe("a\\-z\\]\\^\\\\");
    expect(new RegExp(`^[${cls}]+$`).test("-]^\\az")).toBe(true);
    expect(new RegExp(`^[${cls}]$`).test("b")).toBe(false);
  });
  it("round-trips through unescape", () => {
    expect(unescapeRegex(escapeRegex(nasty, "js"))).toBe(nasty);
    expect(unescapeRegex("tab\\there\\x41\\u0042\\u{1F600}")).toBe("tab\there\u0041\u0042\u{1F600}");
  });
  it("refuses to unescape character classes and operators", () => {
    expect(() => unescapeRegex("\\d+")).toThrow(/character class/);
    expect(() => unescapeRegex("a+")).toThrow(/operator/);
  });
  it("builds Python string literals", () => {
    expect(pyString("a\\.b")).toBe('r"a\\.b"');
    expect(pyString('say "hi"')).toBe('"say \\"hi\\""');
  });
});

describe("extractMatches", () => {
  const base: ExtractOptions = { group: "0", unique: false, caseInsensitiveUnique: false, sort: "none", trim: false };
  const text = "Mail bob@example.com, ALICE@test.org and bob@example.com again; carol@x.io";
  const email = "(?<user>[\\w.+-]+)@(?<domain>[\\w-]+(?:\\.[\\w-]+)+)";
  it("extracts whole matches even without the g flag", () => {
    const r = extractMatches(email, "", text, base);
    expect(r.values).toEqual(["bob@example.com", "ALICE@test.org", "bob@example.com", "carol@x.io"]);
    expect(r.headers).toEqual(["match", "user", "domain"]);
  });
  it("extracts a group by name or number, de-duplicates and sorts", () => {
    expect(extractMatches(email, "g", text, { ...base, group: "domain", unique: true }).values).toEqual(["example.com", "test.org", "x.io"]);
    expect(extractMatches(email, "g", text, { ...base, group: "1", unique: true, caseInsensitiveUnique: true, sort: "asc" }).values).toEqual([
      "ALICE",
      "bob",
      "carol",
    ]);
    expect(extractMatches("\\d+", "g", "10 9 100", { ...base, sort: "asc" }).values).toEqual(["9", "10", "100"]);
  });
  it("explains a missing group", () => {
    expect(() => extractMatches(email, "g", text, { ...base, group: "3" })).toThrow(/2 capture groups/);
    expect(() => extractMatches(email, "g", text, { ...base, group: "host" })).toThrow(/no group named "host"/);
  });
  it("formats output", () => {
    expect(formatValues(["a", "b"], "comma")).toBe("a, b");
    expect(formatValues(["a", "b"], "custom", "\\t")).toBe("a\tb");
    expect(formatValues(["a", "b"], "json")).toBe('[\n  "a",\n  "b"\n]');
    expect(toCsv(["v"], [["x,y"], ['q"']])).toBe('v\n"x,y"\n"q"""');
  });
});

describe("splitText", () => {
  const o: SplitOptions = { literal: false, maxSplits: 0, delimiters: "drop", trim: false, removeEmpty: false };
  it("splits by regex like String.split", () => {
    expect(splitText("\\s*[,;]\\s*", "", "a , b;c", o)).toEqual(["a", "b", "c"]);
    expect(splitText(",", "", "a,,b,", o)).toEqual("a,,b,".split(","));
  });
  it("splits by literal text with regex characters", () => {
    expect(splitText(".", "", "1.2.3", { ...o, literal: true })).toEqual(["1", "2", "3"]);
  });
  it("keeps the rest after max splits", () => {
    expect(splitText(":", "", "a:b:c:d", { ...o, maxSplits: 2 })).toEqual(["a", "b", "c:d"]);
  });
  it("keeps delimiters in the chosen way", () => {
    expect(splitText("[.!?]", "", "Hi. Bye!", { ...o, delimiters: "previous", trim: true, removeEmpty: true })).toEqual(["Hi.", "Bye!"]);
    expect(splitText("\\d", "", "a1b2c", { ...o, delimiters: "separate" })).toEqual(["a", "1", "b", "2", "c"]);
    expect(splitText("(?=[A-Z])", "", "camelCaseString", o)).toEqual(["camel", "Case", "String"]);
    expect(splitText("#", "", "a#b#c", { ...o, delimiters: "next" })).toEqual(["a", "#b", "#c"]);
  });
  it("inserts captured groups like String.split", () => {
    expect(splitText("(-)", "", "a-b", { ...o, delimiters: "groups" })).toEqual("a-b".split(/(-)/));
  });
  it("trims and removes empty pieces", () => {
    expect(splitText("\\n", "", " a \n\n b ", { ...o, trim: true, removeEmpty: true })).toEqual(["a", "b"]);
  });
});

describe("patternSnippet", () => {
  it("converts named groups and flags for Python", () => {
    const { code } = patternSnippet("(?<y>\\d{4})-\\k<y>", "gi", "python");
    expect(code).toContain('re.compile(r"(?P<y>\\d{4})-(?P=y)", re.IGNORECASE)');
    expect(code).toContain("re.findall");
  });
  it("escapes slashes for a JS literal but not inside classes", () => {
    expect(patternSnippet("a/b[/]", "g", "js").code).toBe("const re = /a\\/b[/]/g;");
    expect(patternSnippet("a\\/b", "", "js").code).toBe("const re = /a\\/b/;");
  });
  it("builds Java and PHP calls", () => {
    expect(patternSnippet("\\d+", "i", "java").code).toBe('Pattern re = Pattern.compile("\\\\d+", Pattern.CASE_INSENSITIVE);');
    expect(patternSnippet("\\d+", "gi", "php").code).toBe("preg_match_all('~\\d+~i', $text, $matches);");
  });
});
