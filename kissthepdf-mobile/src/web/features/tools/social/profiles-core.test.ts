// Copied from kissthepdf-web/src/features/tools/social/profiles-core.test.ts by scripts/sync-from-web.mjs (source sha256 e6c8216b7682).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  chapterProblems,
  cleanTag,
  descriptionChecks,
  descriptionHashtags,
  formatChapters,
  formatTime,
  mergeTags,
  parseChapters,
  parseTags,
  parseTime,
  putChaptersInDescription,
  suggestTags,
  tagCost,
  tagsLength,
  titleChecks,
  truncateAt,
} from "./youtube-core";
import { buildLinkPage, escapeHtml, generateBios, initials, joinBio, normalizeUrl, type LinkPage } from "./bio-core";

describe("YouTube tags", () => {
  it("counts the budget the way YouTube does", () => {
    expect(tagCost("vlog")).toBe(4);
    expect(tagCost("travel vlog")).toBe(13); // 11 + 2 quotes
    expect(tagsLength([])).toBe(0);
    expect(tagsLength(["vlog", "travel vlog"])).toBe(4 + 13 + 1);
  });

  it("parses and cleans pasted tags", () => {
    expect(parseTags("#vlog, Travel  Vlog\ntravel vlog,<b>,  goa ")).toEqual(["vlog", "Travel Vlog", "b", "goa"]);
    expect(cleanTag('  "goa trip"  ')).toBe("goa trip");
  });

  it("merges within the 500 budget and reports what didn't fit", () => {
    const long = Array.from({ length: 40 }, (_, i) => `tag number ${i}`); // 15-16 chars with quotes
    const { tags, skipped } = mergeTags(["goa"], long);
    expect(tagsLength(tags)).toBeLessThanOrEqual(500);
    expect(skipped.length).toBeGreaterThan(0);
    expect(tags[0]).toBe("goa");
    expect(mergeTags(["Goa"], ["goa", "beach"]).tags).toEqual(["Goa", "beach"]);
  });

  it("suggests tags from the title and repeated description phrases", () => {
    const tags = suggestTags("Easy Vada Pav Recipe at Home", "This vada pav recipe is easy. Make vada pav with potatoes. Mumbai street food at home, street food lovers.");
    expect(tags[0]).toBe("easy vada pav recipe at home");
    expect(tags).toContain("vada pav");
    expect(tags).toContain("street food");
    expect(tags.every((t) => !t.includes(","))).toBe(true);
  });

  it("doesn't build phrases across a separator in the title", () => {
    const tags = suggestTags("Mumbai Vada Pav at Home: Easy Street Food Recipe", "");
    expect(tags).toContain("mumbai vada pav");
    expect(tags).toContain("easy street food");
    expect(tags.some((t) => t.includes("home easy"))).toBe(false);
  });
});

describe("YouTube title and description", () => {
  it("flags length, brackets, caps and hashtags", () => {
    expect(titleChecks("")[0].level).toBe("error");
    expect(titleChecks("x".repeat(101)).some((c) => c.level === "error")).toBe(true);
    expect(titleChecks("How to <b> cook").some((c) => c.text.includes("<"))).toBe(true);
    expect(titleChecks("THIS IS THE BEST RECIPE EVER").some((c) => c.text.includes("capital"))).toBe(true);
    expect(titleChecks("Easy vada pav recipe you can make at home")).toEqual([{ level: "ok", text: "Length and format look good." }]);
  });

  it("truncates at a word near the visible limit", () => {
    expect(truncateAt("short", 70)).toEqual({ shown: "short", cut: false });
    const r = truncateAt("one two three four five six", 10);
    expect(r).toEqual({ shown: "one two…", cut: true });
  });

  it("finds hashtags but not URL fragments or HTML entities", () => {
    expect(descriptionHashtags("Watch #Goa and #goa https://x.com/a#frag &#39; #2026trip #123")).toEqual(["#Goa", "#2026trip"]);
  });

  it("warns about more than 60 hashtags and validates chapters inside", () => {
    const many = Array.from({ length: 61 }, (_, i) => `#t${i}a`).join(" ");
    expect(descriptionChecks(`Intro text\n${many}`).some((c) => c.level === "error")).toBe(true);
    expect(descriptionChecks("Text\n0:00 Intro\n0:30 Part\n1:10 End").some((c) => c.text.includes("3 chapters"))).toBe(true);
    expect(descriptionChecks("Text\n0:05 Intro\n0:30 Part\n1:10 End").some((c) => c.text.includes("0:00"))).toBe(true);
  });
});

describe("YouTube chapters", () => {
  it("parses times", () => {
    expect(parseTime("0:00")).toBe(0);
    expect(parseTime("12:05")).toBe(725);
    expect(parseTime("1:02:03")).toBe(3723);
    expect(parseTime("75:00")).toBe(4500);
    expect(parseTime("1:75:00")).toBeNull();
    expect(parseTime("1:5")).toBeNull();
    expect(formatTime(3723)).toBe("1:02:03");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(5, true)).toBe("0:00:05");
  });

  it("reads leading, trailing and bracketed timestamps", () => {
    const { entries, ignored } = parseChapters("0:00 Intro\nIngredients - 1:15\n(3:40) Frying\nnot a chapter\n[10:02] - Serving");
    expect(entries).toEqual([
      { seconds: 0, title: "Intro" },
      { seconds: 75, title: "Ingredients" },
      { seconds: 220, title: "Frying" },
      { seconds: 602, title: "Serving" },
    ]);
    expect(ignored).toEqual(["not a chapter"]);
  });

  it("applies YouTube's chapter rules", () => {
    const ok = [
      { seconds: 0, title: "A" },
      { seconds: 10, title: "B" },
      { seconds: 30, title: "C" },
    ];
    expect(chapterProblems(ok)).toEqual([]);
    expect(chapterProblems(ok.slice(0, 2))[0]).toContain("at least 3");
    expect(chapterProblems([{ seconds: 5, title: "A" }, ...ok.slice(1)])[0]).toContain("0:00");
    expect(chapterProblems([ok[0], { seconds: 9, title: "B" }, ok[2]])[0]).toContain("at least 10 seconds");
    expect(chapterProblems([ok[0], ok[2], ok[1]])[0]).toContain("must go up");
    expect(chapterProblems(ok, 35)[0]).toContain("shorter than 10");
    expect(chapterProblems(ok, 25)[0]).toContain("past the end");
  });

  it("formats with consistent hours and replaces an existing block", () => {
    const ch = [
      { seconds: 0, title: "Intro" },
      { seconds: 3700, title: "Late" },
    ];
    expect(formatChapters(ch)).toBe("0:00:00 Intro\n1:01:40 Late");
    const desc = "About\n\n0:00 Old\n1:00 Older\n\nThanks";
    expect(putChaptersInDescription(desc, [{ seconds: 0, title: "New" }])).toBe("About\n\n0:00 New\n\nThanks");
    expect(putChaptersInDescription("About", [{ seconds: 0, title: "New" }])).toBe("About\n\nChapters\n0:00 New");
  });
});

describe("bios", () => {
  const f = { role: "food photographer", topics: "street food, monsoon recipes", audience: "home cooks", location: "Mumbai", proof: "featured in a national magazine", cta: "new recipe every Friday" };

  it("joins in each layout", () => {
    expect(joinBio(["A", "B."], "lines")).toBe("A\nB");
    expect(joinBio(["A", "B"], "pipes")).toBe("A | B");
    expect(joinBio(["A", "B"], "sentence")).toBe("A. B.");
  });

  it("generates distinct bios from the fields", () => {
    const bios = generateBios(f, "lines");
    expect(bios.length).toBeGreaterThanOrEqual(5);
    expect(new Set(bios).size).toBe(bios.length);
    expect(bios[0]).toBe("Food photographer\nStreet food and monsoon recipes\nBased in Mumbai\nFeatured in a national magazine\nNew recipe every Friday");
    expect(bios).toContain("Helping home cooks with street food and monsoon recipes\nFood photographer\nFeatured in a national magazine\nNew recipe every Friday");
  });

  it("needs at least two filled parts", () => {
    expect(generateBios({ role: "Designer", topics: "", audience: "", location: "", proof: "", cta: "" }, "dots")).toEqual([]);
  });
});

describe("link-in-bio page", () => {
  it("normalises safe links and rejects unsafe ones", () => {
    expect(normalizeUrl("example.com/shop")).toBe("https://example.com/shop");
    expect(normalizeUrl("https://youtube.com/@me")).toBe("https://youtube.com/@me");
    expect(normalizeUrl("me@example.com")).toBe("mailto:me@example.com");
    expect(normalizeUrl("tel:+91 98765 43210")).toBe("tel:+919876543210");
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("data:text/html,hi")).toBeNull();
    expect(normalizeUrl("hello")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
  });

  it("escapes text and builds a self-contained page", () => {
    expect(escapeHtml(`<a href="x">'&`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
    expect(initials("Priya Sharma")).toBe("PS");
    const page: LinkPage = {
      name: "Priya <Cooks>",
      bio: "Recipes\nEvery Friday",
      avatar: "",
      description: "",
      links: [
        { id: "1", label: "Shop", url: "example.com/shop" },
        { id: "2", label: "Bad", url: "javascript:alert(1)" },
        { id: "3", label: "", url: "me@example.com" },
      ],
      theme: { bg: "#ffffff", text: "red;}body{x:y", button: "#5b3df5", buttonText: "#fff", shape: "pill", outline: false, font: "system-ui, sans-serif" },
    };
    const html = buildLinkPage(page);
    expect(html).toContain("<title>Priya &lt;Cooks&gt;</title>");
    expect(html).toContain("Recipes<br>Every Friday");
    expect(html).toContain('href="https://example.com/shop" rel="noopener">Shop</a>');
    expect(html).toContain('href="mailto:me@example.com">me@example.com</a>');
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("x:y"); // unsafe colour replaced by the default
    expect(html).toContain(">PC</div>");
  });

  it("embeds only real image data URLs", () => {
    const base = { name: "A", bio: "", description: "", links: [], theme: { bg: "#fff", text: "#000", button: "#000", buttonText: "#fff", shape: "square" as const, outline: true, font: "serif" } };
    expect(buildLinkPage({ ...base, avatar: "data:image/png;base64,iVBORw0KGgo=" })).toContain('<img class="avatar" src="data:image/png;base64,iVBORw0KGgo="');
    expect(buildLinkPage({ ...base, avatar: 'x" onerror="alert(1)' })).not.toContain("onerror");
  });
});
