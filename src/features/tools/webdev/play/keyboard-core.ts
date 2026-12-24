import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";
/** Pure helpers for the keyboard event tester. */

export type KeyInfo = {
  type: string;
  key: string;
  code: string;
  keyCode: number;
  which: number;
  charCode: number;
  location: number;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  isComposing: boolean;
  time: number;
};

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

export const LOCATIONS = [msg("Standard"), msg("Left"), msg("Right"), msg("Numpad")];

export function locationName(location: number, t: Translate = english): string {
  return LOCATIONS[location] ? t(LOCATIONS[location]) : t("Unknown ({location})", { location });
}

/** How a key looks on screen: " " → "Space", named keys stay as-is. */
export function keyLabel(key: string): string {
  if (key === " ") return "Space";
  if (key === "") return "(empty)";
  return key;
}

/** "Ctrl + Shift + K" style combo; the key itself is skipped when it is a modifier. */
export function comboLabel(e: Pick<KeyInfo, "key" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey">, mac = false): string {
  const mods: string[] = [];
  if (e.ctrlKey) mods.push("Ctrl");
  if (e.altKey) mods.push(mac ? "Option" : "Alt");
  if (e.shiftKey) mods.push("Shift");
  if (e.metaKey) mods.push(mac ? "Cmd" : "Meta");
  const isModifier = ["Control", "Shift", "Alt", "Meta", "AltGraph", "OS"].includes(e.key);
  const key = keyLabel(e.key);
  const k = key.length === 1 ? key.toUpperCase() : key;
  return isModifier ? mods.join(" + ") || key : [...mods, k].join(" + ");
}

/** A JavaScript condition that matches this key, as a developer would write it. */
export function jsCondition(e: Pick<KeyInfo, "key" | "code" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey">): string {
  const parts: string[] = [];
  if (e.ctrlKey && e.key !== "Control") parts.push("event.ctrlKey");
  if (e.metaKey && e.key !== "Meta") parts.push("event.metaKey");
  if (e.altKey && e.key !== "Alt") parts.push("event.altKey");
  if (e.shiftKey && e.key !== "Shift" && e.key.length !== 1) parts.push("event.shiftKey");
  parts.push(`event.key === ${JSON.stringify(e.key)}`);
  return parts.join(" && ");
}

const pad = (s: string, n: number) => (s.length >= n ? s : s + " ".repeat(n - s.length));

/** Fixed-width text line for the copied log. */
export function logLine(e: KeyInfo): string {
  const mods = [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta"].filter(Boolean).join("+") || "-";
  return [pad(e.type, 9), pad(JSON.stringify(e.key), 14), pad(e.code || "-", 16), pad(String(e.keyCode), 5), pad(locationName(e.location), 9), pad(mods, 16), e.repeat ? "repeat" : ""].join(" ").trimEnd();
}

export function logText(events: KeyInfo[]): string {
  const header = [pad("type", 9), pad("key", 14), pad("code", 16), pad("kc", 5), pad("location", 9), pad("modifiers", 16)].join(" ").trimEnd();
  return [header, ...events.map(logLine)].join("\n");
}
