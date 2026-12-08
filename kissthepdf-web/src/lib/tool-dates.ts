import data from "@/config/generated/tool-dates.json";

/**
 * Real "last changed" dates per tool and preset page, generated from git
 * history by scripts/gen-tool-dates.mjs (run `npm run dates`, commit the JSON).
 * A page with no entry has no reliable date and shows none.
 */
export type ToolChange = { date: string; subject: string };
export type ToolDates = { updated?: string; changes: ToolChange[] };

type Entry = { updated: string; changes?: ToolChange[] };
const TOOLS = data.tools as Record<string, Entry>;

/** Dates for a tool id or a preset page's slug. */
export function toolDates(id: string): ToolDates {
  const entry = TOOLS[id];
  return { updated: entry?.updated, changes: entry?.changes ?? [] };
}

/** Last change to the home page's own components (undefined if unknown). */
export const HOME_UPDATED: string | undefined = (data.pages as Record<string, string | undefined>).home;
