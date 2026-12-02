import { tools } from "@/config/tools";
import type { ToolDefinition } from "@/types";

export const RELATED_MIN = 4;
export const RELATED_MAX = 6;

/**
 * The 4–6 tools a tool page links to: the tool's own `relatedTools` first
 * (unknown ids and self-links dropped), topped up with its nearest neighbours
 * in the same category so no page is left with a thin or empty list.
 *
 * `baseId` is the tool actually mounted, which differs from `tool.id` on a
 * preset page such as /compress-pdf-to-100kb.
 */
export function relatedToolsFor(tool: ToolDefinition, baseId: string = tool.id): ToolDefinition[] {
  const picked: ToolDefinition[] = [];
  const add = (candidate: ToolDefinition | undefined) => {
    if (!candidate || candidate.id === baseId || candidate.id === tool.id) return;
    if (picked.length < RELATED_MAX && !picked.includes(candidate)) picked.push(candidate);
  };
  for (const id of tool.relatedTools ?? []) add(tools.find((t) => t.id === id));

  if (picked.length < RELATED_MIN) {
    const category = tools.filter((t) => t.category === tool.category);
    const at = category.findIndex((t) => t.id === baseId);
    // Nearest neighbours in config order, alternating after / before.
    for (let step = 1; step < category.length && picked.length < RELATED_MIN; step++) {
      add(category[at + step]);
      if (picked.length < RELATED_MIN) add(category[at - step]);
    }
  }
  // A category with only a few tools: fall back to the neighbours in the full list.
  if (picked.length < RELATED_MIN) {
    const at = tools.findIndex((t) => t.id === baseId);
    for (let step = 1; step < tools.length && picked.length < RELATED_MIN; step++) {
      add(tools[at + step]);
      if (picked.length < RELATED_MIN) add(tools[at - step]);
    }
  }
  return picked;
}
