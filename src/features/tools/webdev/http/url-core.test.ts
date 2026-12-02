import { describe, expect, it } from "vitest";
import { buildQuery, buildUrl, buildUtmUrl, cleanText, cleanUrl, extractQuery, parseQuery, parseUrl, pathSegments, TRACKER_GROUPS, type CleanOptions, type QsOptions } from "./url-core";

const all: CleanOptions = { groups: TRACKER_GROUPS.map((g) => g.id), custom: [], removeAllParams: false, removeHash: false };

describe("parseUrl / buildUrl", () => {
  it("splits every part and decodes the query", () => {
    const { parts, note } = parseUrl("https://user:p%40ss@example.com:8443/a%20b/c?q=caf%C3%A9+au+lait&tag=1&tag=2&flag#top");
    expect(note).toBeUndefined();
    expect(parts.protocol).toBe("https:");
    expect(parts.username).toBe("user");
    expect(parts.password).toBe("p@ss");
    expect(parts.hostname).toBe("example.com");
    expect(parts.port).toBe("8443");
    expect(pathSegments(parts.pathname)).toEqual(["a b", "c"]);
    expect(parts.query).toEqual([
      { key: "q", value: "café au lait", hasValue: true },
      { key: "tag", value: "1", hasValue: true },
      { key: "tag", value: "2", hasValue: true },
      { key: "flag", value: "", hasValue: false },
    ]);
    expect(parts.hash).toBe("top");
  });

  it("assumes https for a bare host, including host:port", () => {
    expect(parseUrl("example.com/x").parts.hostname).toBe("example.com");
    expect(parseUrl("localhost:3000/x").parts.port).toBe("3000");
    expect(parseUrl("example.com").note).toMatch(/https/);
  });

  it("rebuilds an edited URL", () => {
    const { parts } = parseUrl("https://example.com/p?a=1#h");
    parts.query.push({ key: "name", value: "Ann Lee", hasValue: true });
    parts.port = "8080";
    expect(buildUrl(parts)).toBe("https://example.com:8080/p?a=1&name=Ann%20Lee#h");
  });

  it("drops the default port and keeps mailto URLs", () => {
    expect(parseUrl("https://example.com:443/").parts.port).toBe("");
    const m = parseUrl("mailto:ann@example.com?subject=Hi");
    expect(m.special).toBe(false);
    expect(buildUrl(m.parts)).toBe("mailto:ann@example.com?subject=Hi");
  });

  it("rejects garbage", () => {
    expect(() => parseUrl("http://exa mple.com")).toThrow(/not a valid URL/);
  });
});

describe("cleanUrl", () => {
  it("removes trackers and keeps everything else byte-for-byte", () => {
    const r = cleanUrl("https://shop.test/p?id=7&utm_source=nl&utm_medium=email&q=a%20b&fbclid=XYZ&gclid=1#reviews", all);
    expect(r.cleaned).toBe("https://shop.test/p?id=7&q=a%20b#reviews");
    expect(r.removed).toEqual(["utm_source", "utm_medium", "fbclid", "gclid"]);
  });

  it("removes si only on YouTube and Spotify", () => {
    expect(cleanUrl("https://youtu.be/abc?si=xyz&t=42", all).cleaned).toBe("https://youtu.be/abc?t=42");
    expect(cleanUrl("https://example.com/?si=keep", all).cleaned).toBe("https://example.com/?si=keep");
  });

  it("cleans Amazon links including the /ref= path", () => {
    const r = cleanUrl("https://www.amazon.com/dp/B0ABC/ref=sr_1_1?crid=2X&keywords=pen&qid=17&sr=8-1&tag=aff-20", all);
    expect(r.cleaned).toBe("https://www.amazon.com/dp/B0ABC?keywords=pen&tag=aff-20");
  });

  it("supports only-UTM, custom keys with wildcards, removing all params and the hash", () => {
    const utm: CleanOptions = { ...all, groups: ["utm"] };
    expect(cleanUrl("https://x.test/?utm_id=1&fbclid=2", utm).cleaned).toBe("https://x.test/?fbclid=2");
    expect(cleanUrl("https://x.test/?ref=a&aff_id=1&aff_sub=2&k=v", { ...utm, custom: ["ref", "aff_*"] }).cleaned).toBe("https://x.test/?k=v");
    expect(cleanUrl("https://x.test/a?b=1#c", { ...utm, removeAllParams: true, removeHash: true }).cleaned).toBe("https://x.test/a");
  });

  it("cleans URLs inside text, leaving trailing punctuation", () => {
    const { output, results } = cleanText("See https://x.test/a?utm_source=x. Or (https://y.test/?gclid=1&k=2).", all);
    expect(output).toBe("See https://x.test/a. Or (https://y.test/?k=2).");
    expect(results).toHaveLength(2);
  });
});

describe("query strings", () => {
  const o: QsOptions = { space: "percent", arrays: "repeat", sort: false, skipEmpty: false, leadingQuestion: false };
  const rows = [
    { key: "q", value: "red shoes" },
    { key: "size", value: "9" },
    { key: "size", value: "10" },
    { key: "empty", value: "" },
  ];
  it("builds with each array style", () => {
    expect(buildQuery(rows, o)).toBe("q=red%20shoes&size=9&size=10&empty=");
    expect(buildQuery(rows, { ...o, space: "plus", arrays: "brackets", skipEmpty: true })).toBe("q=red+shoes&size[]=9&size[]=10");
    expect(buildQuery(rows, { ...o, arrays: "comma", sort: true, leadingQuestion: true })).toBe("?empty=&q=red%20shoes&size=9,10");
  });
  it("parses and extracts", () => {
    expect(parseQuery("a=1&b=x+y&c=%E2%82%AC&d")).toEqual([
      { key: "a", value: "1", hasValue: true },
      { key: "b", value: "x y", hasValue: true },
      { key: "c", value: "€", hasValue: true },
      { key: "d", value: "", hasValue: false },
    ]);
    expect(parseQuery("bad=%E2%82")[0].value).toBe("%E2%82");
    expect(extractQuery("https://x.test/p?a=1&b=2#frag")).toBe("a=1&b=2");
    expect(extractQuery("?a=1")).toBe("a=1");
    expect(extractQuery("a=1&b=2")).toBe("a=1&b=2");
  });
});

describe("buildUtmUrl", () => {
  const f = { source: "Newsletter", medium: "email", campaign: "Spring Sale 2026", term: "", content: "", id: "" };
  it("adds tags, normalising case and spaces, before the fragment", () => {
    expect(buildUtmUrl("https://shop.test/sale?ref=home#top", f, { lowercase: true, spaces: "underscore" }).url).toBe(
      "https://shop.test/sale?ref=home&utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale_2026#top"
    );
  });
  it("replaces existing utm values and encodes spaces", () => {
    expect(buildUtmUrl("shop.test/?utm_source=old&x=1", f, { lowercase: false, spaces: "keep" }).url).toBe(
      "https://shop.test/?x=1&utm_source=Newsletter&utm_medium=email&utm_campaign=Spring%20Sale%202026"
    );
  });
  it("validates", () => {
    expect(buildUtmUrl("ftp://x.test", f, { lowercase: true, spaces: "keep" }).error).toMatch(/http/);
    expect(buildUtmUrl("https://x.test", { ...f, source: "" }, { lowercase: true, spaces: "keep" }).error).toMatch(/utm_source/);
  });
});
