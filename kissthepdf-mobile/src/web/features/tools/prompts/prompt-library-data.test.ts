// Copied from kissthepdf-web/src/features/tools/prompts/prompt-library-data.test.ts by scripts/sync-from-web.mjs (source sha256 71acb122ab3d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies say @mobile-adapted.
import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { PROMPT_CATEGORIES, PROMPTS } from "./prompt-library-data";
import { blankLabel, fillPrompt, isLongBlank, openInClaudeUrl, promptBlanks } from "./prompt-core";

const toolIds = new Set(tools.map((t) => t.id));

describe("Claude prompt library", () => {
  it("has 20 to 30 prompts with unique ids and titles", () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(20);
    expect(PROMPTS.length).toBeLessThanOrEqual(30);
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
    expect(new Set(PROMPTS.map((p) => p.title.toLowerCase())).size).toBe(PROMPTS.length);
  });

  it("uses every category", () => {
    for (const c of PROMPT_CATEGORIES) expect(PROMPTS.some((p) => p.category === c), c).toBe(true);
  });

  for (const p of PROMPTS) {
    describe(p.id, () => {
      it("is well formed", () => {
        expect(p.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(PROMPT_CATEGORIES).toContain(p.category);
        expect(p.summary.length).toBeGreaterThan(30);
        expect(p.summary.length).toBeLessThanOrEqual(140);
        // "Detailed": real context and an explicit output format, not a one-liner.
        expect(p.prompt.length).toBeGreaterThanOrEqual(500);
        expect(p.prompt).toBe(p.prompt.trim());
      });

      it("has balanced input tags and well-formed blanks", () => {
        const open = [...p.prompt.matchAll(/^<([a-z_0-9]+)>$/gm)].map((m) => m[1]);
        const close = [...p.prompt.matchAll(/^<\/([a-z_0-9]+)>$/gm)].map((m) => m[1]);
        expect(close).toEqual(open);
        // Every [ … ] is either a user blank (upper case) or a lower-case note for Claude.
        for (const m of p.prompt.matchAll(/\[([^\]\n]+)\]/g)) {
          const inner = m[1];
          const blank = /^[A-Z][^a-z]*$/.test(inner);
          const note = /^[a-z][^A-Z]*$/.test(inner);
          expect(blank || note, `ambiguous bracket [${inner}]`).toBe(true);
        }
        // Pasted material sits inside a tag.
        for (const b of promptBlanks(p.prompt).filter(isLongBlank)) {
          expect(p.prompt, b).toMatch(new RegExp(`<([a-z_0-9]+)>\\n\\[${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]\\n</\\1>`));
        }
      });

      it("links only to tools that exist", () => {
        if (p.tool) expect(toolIds.has(p.tool.id), p.tool.id).toBe(true);
      });
    });
  }
});

describe("prompt blanks", () => {
  const prompt = "Role: [JOB TITLE] at [COMPANY].\n<cv>\n[PASTE YOUR RESUME]\n</cv>\nAgain [JOB TITLE]; write [add number] if missing.";

  it("finds distinct upper-case blanks in order", () => {
    expect(promptBlanks(prompt)).toEqual(["JOB TITLE", "COMPANY", "PASTE YOUR RESUME"]);
  });

  it("fills every occurrence and keeps empty ones", () => {
    const out = fillPrompt(prompt, { "JOB TITLE": "Designer", COMPANY: "  " });
    expect(out).toContain("Role: Designer at [COMPANY].");
    expect(out).toContain("Again Designer;");
    expect(out).toContain("[PASTE YOUR RESUME]");
    expect(out).toContain("[add number]");
  });

  it("does not treat replacement text as a pattern", () => {
    expect(fillPrompt("[A]", { A: "$& and $1" })).toBe("$& and $1");
  });

  it("makes readable labels", () => {
    expect(blankLabel("JOB TITLE")).toBe("Job title");
    expect(blankLabel("TYPE OF DOCUMENT, E.G. PDF REPORT")).toBe("Type of document, e.g. PDF report");
    expect(isLongBlank("PASTE YOUR NOTES")).toBe(true);
    expect(isLongBlank("COMPANY")).toBe(false);
  });

  it("builds a claude.ai link only for prompts that fit in a URL", () => {
    expect(openInClaudeUrl("Hi & bye")).toBe("https://claude.ai/new?q=Hi%20%26%20bye");
    expect(openInClaudeUrl("x".repeat(9000))).toBeNull();
  });
});
