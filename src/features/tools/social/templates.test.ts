import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { graphemeCount } from "../everyday/text-core";
import { buildLinkPage, buttonShadow, pageBackground, rgba, type BioFields } from "./bio-core";
import { BIO_HINTS, BIO_TEMPLATES, applyBioTemplate, previewBioTemplate } from "./bio-templates";
import { CAPTION_TEMPLATES } from "./caption-templates";
import { HASHTAG_SETS, addSet } from "./hashtag-templates";
import { hashtagsFromList } from "./hashtag-core";
import { LINK_THEMES } from "./linkinbio-templates";
import { fillTemplateAction } from "./template-ai";
import { fillTokens, placeholdersIn, tokensIn } from "./template-core";
import { THREAD_TEMPLATES } from "./thread-templates";
import { splitThread } from "./thread-core";
import { YOUTUBE_TEMPLATES, applyYoutubeTemplate, chaptersFor, hashtagsFor } from "./youtube-templates";
import { parseChapters, DESCRIPTION_LIMIT } from "./youtube-core";

const EMOJI = /\p{Extended_Pictographic}/u;

const galleries = { bio: BIO_TEMPLATES, caption: CAPTION_TEMPLATES, thread: THREAD_TEMPLATES, hashtag: HASHTAG_SETS, youtube: YOUTUBE_TEMPLATES, link: LINK_THEMES };

describe("template galleries", () => {
  for (const [name, list] of Object.entries(galleries)) {
    it(`${name}: at least 20, unique ids, named, grouped and described`, () => {
      expect(list.length).toBeGreaterThanOrEqual(20);
      const ids = list.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const t of list) {
        expect(t.id).toMatch(/^[a-z0-9-]+$/);
        expect(t.name.trim(), t.id).not.toBe("");
        expect(t.group, t.id).toBeTruthy();
        expect(t.description?.length ?? 0, t.id).toBeGreaterThan(10);
      }
      expect(new Set(list.map((t) => t.group)).size).toBeGreaterThanOrEqual(4);
    });
  }

  it("contain no emoji", () => {
    for (const list of Object.values(galleries)) for (const t of list) expect(EMOJI.test(JSON.stringify(t)), t.id).toBe(false);
  });
});

describe("token filling", () => {
  it("fills values and leaves hints for empty ones", () => {
    expect(fillTokens("{a} and {b}", { a: "One", b: " " }, { b: "two" })).toBe("One and [two]");
    expect(tokensIn("{a} x {b}")).toEqual(["a", "b"]);
    expect(placeholdersIn("Hi [name], meet [x]")).toEqual(["[name]"]);
  });
});

describe("bio templates", () => {
  const empty: BioFields = { role: "", topics: "", audience: "", location: "", proof: "", cta: "" };

  it("only use the bio fields, and every token has an example", () => {
    for (const t of BIO_TEMPLATES) {
      for (const k of tokensIn(t.body)) {
        expect(Object.keys(BIO_HINTS), `${t.id}: {${k}}`).toContain(k);
        expect(t.example[k as keyof BioFields].trim(), `${t.id}: example for ${k}`).not.toBe("");
      }
    }
  });

  it("previews read as finished bios that fit the platform", () => {
    for (const t of BIO_TEMPLATES) {
      const p = previewBioTemplate(t, empty);
      expect(placeholdersIn(p), t.id).toEqual([]);
      expect(p).not.toMatch(/[{}]/);
      expect(graphemeCount(p), `${t.id}: ${p}`).toBeLessThanOrEqual(t.tags?.includes("linkedin") ? 220 : 150);
    }
  });

  it("applies with the user's fields and marks the rest", () => {
    const t = BIO_TEMPLATES.find((x) => x.id === "local-business")!;
    expect(applyBioTemplate(t, { ...empty, role: "Bakery", location: "Pune" })).toBe("Bakery in Pune\n[what you post about]\n[a fact that builds trust]\n[what to do next]");
    expect(previewBioTemplate(t, { ...empty, role: "Bakery" }).startsWith("Bakery in Indiranagar")).toBe(true);
  });
});

describe("caption, thread and YouTube templates", () => {
  it("captions have placeholders and no unfilled tokens", () => {
    for (const t of CAPTION_TEMPLATES) {
      expect(placeholdersIn(t.body).length, t.id).toBeGreaterThan(0);
      expect(t.body).not.toMatch(/[{}]/);
      expect(graphemeCount(t.body), t.id).toBeLessThanOrEqual(2200);
    }
  });

  it("threads split into at least four posts that fit X", () => {
    for (const t of THREAD_TEMPLATES) {
      const posts = splitThread(t.body, { limit: 280, weighted: true, numbering: "slash", position: "end" });
      expect(posts.length, t.id).toBeGreaterThanOrEqual(4);
      expect(t.body.split("\n---\n").length, t.id).toBe(posts.length);
      expect(placeholdersIn(t.body).length).toBeGreaterThan(0);
    }
  });

  it("YouTube templates fill title, chapters and hashtags", () => {
    for (const t of YOUTUBE_TEMPLATES) {
      for (const k of tokensIn(t.body)) expect(["title", "chapters", "hashtags"], t.id).toContain(k);
      const out = applyYoutubeTemplate(t, { title: "Crisp dosa at home", tags: ["dosa recipe", "south indian"], chapters: "0:00 Intro\n1:00 Batter\n4:00 Cooking" });
      expect(out, t.id).not.toMatch(/[{}]/);
      expect(out).toContain("Crisp dosa at home");
      expect(graphemeCount(out)).toBeLessThan(DESCRIPTION_LIMIT);
      if (t.body.includes("{chapters}")) expect(parseChapters(out).entries.length, t.id).toBe(3);
    }
  });

  it("falls back to editable chapters and hashtags", () => {
    expect(parseChapters(chaptersFor("")).entries.length).toBeGreaterThanOrEqual(3);
    expect(chaptersFor("0:00 A\n1:00 B")).toBe("0:00 A\n1:00 B");
    expect(hashtagsFor(["street food", "mumbai"])).toBe("#streetfood #mumbai");
    expect(hashtagsFor([])).toBe("#[topic] #[niche]");
    expect(applyYoutubeTemplate(YOUTUBE_TEMPLATES[0], { title: "", tags: [], chapters: "" }).startsWith("[Video title]:")).toBe(true);
  });
});

describe("hashtag sets", () => {
  it("each set makes at least 10 distinct hashtags", () => {
    for (const s of HASHTAG_SETS) {
      const tags = hashtagsFromList(s.phrases.join("\n"), "camel", false);
      expect(tags.length, s.id).toBeGreaterThanOrEqual(10);
      expect(new Set(tags.map((t) => t.toLowerCase())).size, s.id).toBe(tags.length);
    }
  });

  it("adds a set under the user's list without repeats", () => {
    expect(addSet("vada pav\nStreet Food", ["street food", "local eats"])).toBe("vada pav\nStreet Food\nlocal eats");
    expect(addSet("", ["a", "b"])).toBe("a\nb");
  });
});

/** WCAG relative luminance and contrast ratio. */
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("link-in-bio themes", () => {
  it("meet WCAG AA for text and buttons on every background colour", () => {
    for (const t of LINK_THEMES) {
      const bgs = [t.bg, ...(t.bg2 && (t.background === "gradient" || t.background === "glow") ? [t.bg2] : [])];
      for (const bg of bgs) {
        expect(contrast(t.text, bg), `${t.id} text on ${bg}`).toBeGreaterThanOrEqual(4.5);
        if (t.outline) expect(contrast(t.text, bg), `${t.id} outline button`).toBeGreaterThanOrEqual(4.5);
      }
      if (!t.outline) expect(contrast(t.buttonText, t.button), `${t.id} button`).toBeGreaterThanOrEqual(4.5);
      expect(["sans", "serif", "mono", "rounded", "condensed", "slab"]).toContain(t.font);
    }
  });

  it("builds CSS-only backgrounds and shadows into the exported page", () => {
    expect(rgba("#ff0000", 0.5)).toBe("rgba(255, 0, 0, 0.5)");
    expect(rgba("#0f0", 1)).toBe("rgba(0, 255, 0, 1)");
    expect(pageBackground({ bg: "#ffffff", text: "#000000" })).toBe("#ffffff");
    expect(pageBackground({ bg: "#111111", bg2: "#222222", text: "#ffffff", background: "gradient" })).toBe("linear-gradient(160deg, #111111 0%, #222222 100%)");
    expect(pageBackground({ bg: "#ffffff", text: "#000000", background: "dots" })).toContain("radial-gradient(rgba(0, 0, 0, 0.13)");
    expect(pageBackground({ bg: "#ffffff", bg2: "javascript:x", text: "#000000", background: "gradient" })).toBe("linear-gradient(160deg, #ffffff 0%, #ffffff 100%)");
    expect(buttonShadow({ text: "#111111", shadow: "hard" })).toBe("4px 4px 0 #111111");
    const html = buildLinkPage({
      name: "A",
      bio: "",
      avatar: "",
      description: "",
      links: [{ id: "1", label: "Site", url: "example.com" }],
      theme: { ...LINK_THEMES.find((t) => t.id === "brutalist")!, font: "system-ui" },
    });
    expect(html).toContain("repeating-linear-gradient(135deg");
    expect(html).toContain("box-shadow: 4px 4px 0 #111111");
    expect(html).not.toMatch(/https?:\/\/(?!example\.com)/);
  });
});

describe("fill-template AI", () => {
  it("sends the template and brief, and parses the filled text", async () => {
    const apply = vi.fn();
    const action = fillTemplateAction({ text: "Hook: [hook]\n\n[ask]", target: { label: "Instagram caption", limit: 2200 }, apply });
    const { value, body } = await runWithReply(action, JSON.stringify({ text: '"Hook: fresh bread\n\nOrder today"' }), "a bakery in Pune");
    const user = body.messages[1].content;
    expect(user).toContain("a bakery in Pune");
    expect(user).toContain("[hook]");
    expect(user).toContain("2,200");
    expect(value).toBe("Hook: fresh bread\n\nOrder today");
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("refuses text without placeholders and empty replies", async () => {
    await expect(buildRequest(fillTemplateAction({ text: "", target: { label: "x" }, apply: () => {} }), "a")).rejects.toThrow("Pick a template first.");
    await expect(buildRequest(fillTemplateAction({ text: "All done", target: { label: "x" }, apply: () => {} }), "a")).rejects.toThrow("no [placeholders]");
    await expect(runWithReply(fillTemplateAction({ text: "[ab]", target: { label: "x" }, apply: () => {} }), '{"text":""}', "b")).rejects.toMatchObject({ kind: "format" });
  });
});
