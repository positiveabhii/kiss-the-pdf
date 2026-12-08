// Copied from kissthepdf-web/src/features/tools/social/posts-core.test.ts by scripts/sync-from-web.mjs (source sha256 08b602f09e80).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { DEFAULT_CAPTION_OPTIONS, countFor, formatCaption, visiblePart } from "./caption-core";
import { countHashtags, extractHashtags, extractMentions, formatList, hashtagsFromList, hashtagsFromText, toHashtag } from "./hashtag-core";
import { label, splitThread, stripNumbering } from "./thread-core";
import { HASHTAG_RULE_BY_PLATFORM, LIMIT_BY_ID } from "./platforms";

const B = "\u2800";

describe("caption formatter", () => {
  it("puts an invisible spacer on blank lines and trims trailing spaces", () => {
    const r = formatCaption("Line one  \n\nLine two\n\n\n\nLine three\n\n", DEFAULT_CAPTION_OPTIONS);
    expect(r.text).toBe(`Line one\n${B}\nLine two\n${B}\nLine three`);
    expect(r.spacedLines).toBe(2);
  });

  it("keeps runs of blank lines when not collapsing, and supports other spacers", () => {
    expect(formatCaption("a\n\n\nb", { ...DEFAULT_CAPTION_OPTIONS, collapseBlank: false, spacer: "dot" }).text).toBe("a\n.\n.\nb");
    expect(formatCaption("a\n\nb", { ...DEFAULT_CAPTION_OPTIONS, spacer: "zwsp" }).text).toBe("a\n\u200B\nb");
    expect(formatCaption("a\n\nb", { ...DEFAULT_CAPTION_OPTIONS, spacer: "none" }).text).toBe("a\n\nb");
  });

  it("is idempotent: formatting the output again changes nothing", () => {
    const once = formatCaption("Hi\n\nthere #Tag #tag", { ...DEFAULT_CAPTION_OPTIONS, hashtagsToEnd: true, hashtagGap: true }).text;
    expect(formatCaption(once, { ...DEFAULT_CAPTION_OPTIONS, hashtagsToEnd: true, hashtagGap: true }).text).toBe(once);
  });

  it("moves hashtags to the end, de-duplicates and caps them", () => {
    const r = formatCaption("Sunset at #Goa beach #travel\n#goa #India #Travel #beach #sunset #photo", {
      ...DEFAULT_CAPTION_OPTIONS,
      hashtagsToEnd: true,
      maxHashtags: HASHTAG_RULE_BY_PLATFORM.get("instagram")!.max,
    });
    expect(r.text).toBe(`Sunset at beach\n${B}\n#Goa #travel #India #beach #sunset`);
    expect(r.duplicates).toEqual(["goa", "Travel"]);
    expect(r.overCap).toEqual(["photo"]);
  });

  it("adds a three-line gap before hashtags and ignores C# and numbers", () => {
    const r = formatCaption("Learning C# today #code #2026", { ...DEFAULT_CAPTION_OPTIONS, hashtagsToEnd: true, hashtagGap: true });
    expect(r.text).toBe(`Learning C# today #2026\n${B}\n${B}\n${B}\n#code`);
  });

  it("removes repeated hashtags in place when not moving them", () => {
    expect(formatCaption("#a one #A two #b", DEFAULT_CAPTION_OPTIONS).text).toBe("#a one two #b");
  });

  it("counts like the platform and finds the 'more' cut", () => {
    expect(countFor(LIMIT_BY_ID.get("x-post")!, "日本 https://example.com/very/long/path")).toBe(4 + 1 + 23);
    expect(countFor(LIMIT_BY_ID.get("instagram-caption")!, "café 👍🏽")).toBe(6);
    const v = visiblePart("The quick brown fox jumps over the lazy dog", 20);
    expect(v.shown).toBe("The quick brown fox");
    expect(v.hidden).toBe(" jumps over the lazy dog");
    expect(visiblePart("short", 125)).toEqual({ shown: "short", hidden: "" });
  });
});

describe("hashtags", () => {
  it("builds hashtags in three styles", () => {
    expect(toHashtag("social media tips")).toBe("SocialMediaTips");
    expect(toHashtag("Social Media Tips", "lower")).toBe("socialmediatips");
    expect(toHashtag("#already tagged", "keep")).toBe("alreadytagged");
    expect(toHashtag("Café crème", "camel", true)).toBe("CafeCreme");
    expect(toHashtag("दिवाली की शुभकामनाएं")).toBe("दिवालीकीशुभकामनाएं");
    expect(toHashtag("2026")).toBeNull();
    expect(toHashtag("!!!")).toBeNull();
    expect(toHashtag("top 10 tips")).toBe("Top10Tips");
  });

  it("turns a list into unique hashtags", () => {
    expect(hashtagsFromList("travel, Travel\nstreet food; #MumbaiDiaries #mumbaidiaries", "camel", false)).toEqual(["Travel", "StreetFood", "MumbaiDiaries"]);
  });

  it("picks keywords from free text", () => {
    const tags = hashtagsFromText("Easy vegan biryani. This vegan biryani uses basmati rice and the rice is fluffy. Vegan cooking is easy.", "camel", false, 5);
    expect(tags[0]).toBe("VeganBiryani");
    expect(tags).toContain("Vegan");
    expect(tags).not.toContain("The");
  });

  it("extracts hashtags with counts, ignoring C#, URLs fragments and numbers", () => {
    const found = extractHashtags("#Travel tips! #travel #food\nC# guide https://x.com/page#section #2026 #日本 #food_lovers");
    expect(found).toEqual([
      { value: "Travel", count: 2 },
      { value: "food", count: 1 },
      { value: "日本", count: 1 },
      { value: "food_lovers", count: 1 },
    ]);
    expect(countHashtags("#a #b #a #1")).toBe(3);
  });

  it("extracts mentions but not email addresses", () => {
    const found = extractMentions("Thanks @Priya_K and @priya_k! Mail me at me@example.com. Also @user@mastodon.social and @name.bsky.social.");
    expect(found.map((f) => f.value)).toEqual(["Priya_K", "user@mastodon.social", "name.bsky.social"]);
    expect(found[0].count).toBe(2);
  });

  it("formats lists", () => {
    expect(formatList(["a", "b"], "space")).toBe("#a #b");
    expect(formatList(["a", "b"], "lines", "@")).toBe("@a\n@b");
    expect(formatList(["a", "b"], "comma")).toBe("#a, #b");
  });
});

describe("thread splitter", () => {
  const long = Array.from({ length: 30 }, (_, i) => `Sentence number ${i + 1} explains one small idea clearly.`).join(" ");

  it("keeps every post within the limit including the counter", () => {
    const posts = splitThread(long, { limit: 280, weighted: true, numbering: "slash", position: "end" });
    expect(posts.length).toBeGreaterThan(5);
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(280);
    expect(posts[0].text.endsWith(` 1/${posts.length}`)).toBe(true);
    // Breaks at sentence ends.
    for (const p of posts) expect(p.text.replace(/ \d+\/\d+$/, "")).toMatch(/\.$/);
  });

  it("reserves room for two-digit counters", () => {
    const posts = splitThread(long + " " + long + " " + long, { limit: 120, weighted: false, numbering: "paren", position: "start" });
    expect(posts.length).toBeGreaterThanOrEqual(10);
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(120);
    expect(posts[9].text.startsWith(`(10/${posts.length}) `)).toBe(true);
  });

  it("never splits a URL and counts it as 23 on X", () => {
    const url = "https://example.com/" + "a".repeat(200);
    const posts = splitThread(`Read this ${url} and tell me what you think. ` + "More words here. ".repeat(30), { limit: 280, weighted: true, numbering: "none", position: "end" });
    expect(posts[0].text).toContain(url);
    for (const p of posts) expect(p.length).toBeLessThanOrEqual(280);
  });

  it("forces a break at ---, keeps paragraphs together and hard-splits a giant word", () => {
    const posts = splitThread("First part.\n---\nSecond part.\n\nStill second.", { limit: 280, weighted: false, numbering: "none", position: "end" });
    expect(posts.map((p) => p.text)).toEqual(["First part.", "Second part.\n\nStill second."]);
    const giant = splitThread("x".repeat(250), { limit: 100, weighted: false, numbering: "short", position: "start" });
    expect(giant.map((p) => p.length)).toEqual([100, 100, 59]);
    expect(giant[2].text).toBe("3/ " + "x".repeat(56));
  });

  it("handles empty text and labels", () => {
    expect(splitThread("   ", { limit: 280, weighted: true, numbering: "slash", position: "end" })).toEqual([]);
    expect(label("slash", 2, 9)).toBe("2/9");
    expect(label("paren", 2, 9)).toBe("(2/9)");
    expect(label("short", 2, 9)).toBe("2/");
    expect(stripNumbering("1/5 Hello there")).toBe("Hello there");
    expect(stripNumbering("Hello there (2/5)")).toBe("Hello there");
    expect(stripNumbering("Hello 24/7 world")).toBe("Hello 24/7 world");
  });
});
