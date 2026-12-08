import { describe, expect, it } from "vitest";
import { CATEGORIES, getTool, searchTools, TOOLS } from "../catalog";
import { PORTED, SKIPPED, statusOf } from "../status";
import { SCREENS } from "../../tools/screens";

describe("catalog", () => {
  it("has a tool entry for every ported id and no unknown skips", () => {
    for (const id of PORTED) expect(getTool(id), id).toBeTruthy();
    for (const id of Object.keys(SKIPPED)) expect(getTool(id), id).toBeTruthy();
  });

  it("has a screen for every ported id (and nothing else)", () => {
    expect(Object.keys(SCREENS).sort()).toEqual([...PORTED].sort());
  });

  it("classifies every tool", () => {
    for (const t of TOOLS) expect(["ported", "planned", "skipped"]).toContain(statusOf(t.id).kind);
    expect(CATEGORIES.length).toBeGreaterThan(10);
  });

  it("finds tools by name and keyword", () => {
    expect(searchTools("merge pdf")[0].id).toBe("merge-pdf");
    expect(searchTools("photo 50kb").some((t) => t.id === "compress-image")).toBe(true);
    expect(searchTools("")).toEqual([]);
  });
});
