import type { ToolDefinition } from "../types";
import { en, type MessageKey, type Messages } from "./messages/en";
import { DEFAULT_LOCALE, localizePath } from "./locales";

export type Vars = Record<string, string | number>;

/** Fills `{placeholders}`. Unknown placeholders are left as they are. */
export function format(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/** The name and one-line description of a tool, in a locale. */
export type ToolLabel = { name: string; description: string };

/**
 * Everything a component needs to render in one language. Server components
 * receive it as a prop (default: English); client components get it from
 * `useI18n()`.
 */
export interface I18n {
  locale: string;
  t: (key: MessageKey, vars?: Vars) => string;
  /** The URL of an English path in this locale (unchanged when the page has no translation). */
  href: (path: string) => string;
  /** A tool with its name, description and link in this locale. */
  tool: <T extends Pick<ToolDefinition, "id" | "name" | "description" | "href">>(tool: T) => T;
  /** A tool's translated name, or `fallback` when it has none. */
  toolName: (id: string, fallback: string) => string;
}

export function createI18n(locale: string, messages: Messages, toolLabels: Record<string, ToolLabel>): I18n {
  return {
    locale,
    t: (key, vars) => format(messages[key] ?? en[key] ?? key, vars),
    href: (path) => localizePath(locale, path),
    tool: (tool) => {
      const label = toolLabels[tool.id];
      return label ? { ...tool, ...label, href: localizePath(locale, tool.href) } : tool;
    },
    toolName: (id, fallback) => toolLabels[id]?.name ?? fallback,
  };
}

/** English: the source strings, unchanged URLs, unchanged tools. */
export const EN: I18n = {
  locale: DEFAULT_LOCALE,
  t: (key, vars) => format(en[key] ?? key, vars),
  href: (path) => path,
  tool: (tool) => tool,
  toolName: (_id, fallback) => fallback,
};
