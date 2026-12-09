import { describe, expect, it } from "vitest";
import { GIT_SECTIONS, searchRecipes, searchSections, UNDO_RECIPES } from "./git-commands";

describe("git reference data", () => {
  it("has unique section and recipe ids", () => {
    expect(new Set(GIT_SECTIONS.map((s) => s.id)).size).toBe(GIT_SECTIONS.length);
    expect(new Set(UNDO_RECIPES.map((s) => s.id)).size).toBe(UNDO_RECIPES.length);
  });
  it("every command starts with git (or a shell step using git)", () => {
    for (const s of GIT_SECTIONS) for (const c of s.commands) expect(c.cmd.startsWith("git "), c.cmd).toBe(true);
  });
  it("searches by all words", () => {
    expect(searchSections("stash untracked").flatMap((s) => s.commands.map((c) => c.cmd))).toEqual(["git stash -u"]);
    expect(searchSections("")).toBe(GIT_SECTIONS);
    expect(searchRecipes("deleted branch").map((r) => r.id)).toContain("recover-branch");
    expect(searchSections("zzzz")).toEqual([]);
  });
});
