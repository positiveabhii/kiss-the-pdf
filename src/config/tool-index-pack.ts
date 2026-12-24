import type { ToolCategory } from "@/types";
import type { ToolIndex } from "./tool-index";

/**
 * The tool index in a compact form for sending to the browser. The root layout
 * passes it to ToolIndexProvider, so it is embedded in every page (and in the
 * HTML copy of it); repeating the five keys and the href for 500+ tools made it
 * the largest part of most pages. Safe to import from client code.
 */
export type PackedToolIndex = {
  /** Category names, referenced by position in `t`. */
  c: ToolCategory[];
  /** [id, name, category position, icon], plus the href when it isn't "/<id>". */
  t: ([string, string, number, string] | [string, string, number, string, string])[];
  /** Variant page slugs, without the leading "/". */
  v: string[];
  /** Prompts as [id, title]. */
  p: [string, string][];
};

export function packToolIndex(index: ToolIndex): PackedToolIndex {
  const c: ToolCategory[] = [];
  const t = index.tools.map((tool): PackedToolIndex["t"][number] => {
    let at = c.indexOf(tool.category);
    if (at < 0) at = c.push(tool.category) - 1;
    return tool.href === `/${tool.id}` ? [tool.id, tool.name, at, tool.icon] : [tool.id, tool.name, at, tool.icon, tool.href];
  });
  return {
    c,
    t,
    v: index.variantPaths.map((path) => path.replace(/^\//, "")),
    p: index.prompts.map((prompt) => [prompt.id, prompt.title]),
  };
}

export function unpackToolIndex(packed: PackedToolIndex): ToolIndex {
  return {
    tools: packed.t.map(([id, name, at, icon, href]) => ({ id, name, category: packed.c[at], href: href ?? `/${id}`, icon })),
    variantPaths: packed.v.map((slug) => `/${slug}`),
    prompts: packed.p.map(([id, title]) => ({ id, title })),
  };
}
