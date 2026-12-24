import { describe, expect, it } from "vitest";
import { buildToolIndex } from "./tool-index";
import { packToolIndex, unpackToolIndex } from "./tool-index-pack";

describe("packed tool index", () => {
  it("round-trips to the same index", async () => {
    for (const locale of ["en", "ja"] as const) {
      const index = await buildToolIndex(locale);
      expect(unpackToolIndex(packToolIndex(index))).toEqual(index);
    }
  });

  it("keeps an href that isn't /<id>", () => {
    const index = { tools: [{ id: "a", name: "A", category: "Edit" as const, href: "/elsewhere", icon: "X" }], variantPaths: ["/v"], prompts: [] };
    expect(unpackToolIndex(packToolIndex(index))).toEqual(index);
  });

  it("is much smaller than the plain index", async () => {
    const index = await buildToolIndex("en");
    expect(JSON.stringify(packToolIndex(index)).length).toBeLessThan(JSON.stringify(index).length * 0.6);
  });
});
