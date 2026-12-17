import type { ToolIndexEntry, ToolSearchData } from "@/config/tool-index";

// Client-safe: imports only types, so it never pulls the full tool definitions into a browser bundle.
/** Whether a tool matches a lower-cased search query. `extra` is the tool's ToolSearchData entry, when loaded. */
export function matchesToolQuery(tool: ToolIndexEntry, q: string, extra?: ToolSearchData[string]): boolean {
  return (
    tool.name.toLowerCase().includes(q) ||
    tool.category.toLowerCase().includes(q) ||
    Boolean(extra?.description.toLowerCase().includes(q)) ||
    Boolean(extra?.keywords?.some((k) => k.toLowerCase().includes(q)))
  );
}
