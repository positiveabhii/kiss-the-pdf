import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { CATEGORY_STYLE } from "@/config/category-style";
import { TOOL_ICONS } from "./tool-icon-map";

describe("TOOL_ICONS", () => {
  it("holds every icon a tool, preset or category names", () => {
    const named = new Set<string>();
    for (const t of tools) if (t.icon) named.add(t.icon);
    for (const v of toolVariants) {
      const icon = (v.definition as { icon?: string } | undefined)?.icon;
      if (icon) named.add(icon);
    }
    for (const s of Object.values(CATEGORY_STYLE)) if (s.icon) named.add(s.icon);
    const missing = [...named].filter((n) => !TOOL_ICONS[n]);
    expect(missing, "add these to src/components/layout/tool-icon-map.ts").toEqual([]);
  });
});
