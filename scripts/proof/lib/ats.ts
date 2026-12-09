/**
 * An ATS-style check of extracted resume text: what a parser that reads the
 * PDF's text layer would see. Pure: takes the text and what the resume says,
 * returns named pass/fail checks with the evidence.
 */
import type { TextItemLike } from "./text-lines";

export interface AtsSection {
  /** The heading as drawn (case applied). */
  heading: string;
  /** Text of the section's first entry (job title, school…), if it has entries. */
  firstItem?: string;
  /** Date ranges drawn in the section, e.g. "Apr 2022 – Present". */
  dates: string[];
}

export interface AtsExpect {
  name: string;
  /** Contact details as drawn: email, phone, location, links. */
  contact: string[];
  sections: AtsSection[];
  /** A long bullet that must come through as one unbroken sentence. */
  sentence?: string;
}

export interface AtsCheck {
  id: "text" | "name" | "contact" | "headings" | "order" | "dates" | "sentences";
  label: string;
  pass: boolean;
  detail: string;
}

export interface AtsResult {
  pass: boolean;
  checks: AtsCheck[];
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();
const lc = (s: string) => squash(s).toLowerCase();

/** Lines in visual order: top to bottom, then left to right (how position-based parsers read). */
export function itemsToTextByPosition(items: readonly unknown[], tolerance = 2): string {
  const its = (items as Partial<TextItemLike>[]).filter((i): i is TextItemLike => typeof i.str === "string" && Array.isArray(i.transform) && i.str.trim() !== "");
  const rows: { y: number; parts: { x: number; s: string }[] }[] = [];
  for (const it of its) {
    const y = it.transform[5];
    let row = rows.find((r) => Math.abs(r.y - y) <= tolerance);
    if (!row) rows.push((row = { y, parts: [] }));
    row.parts.push({ x: it.transform[4], s: it.str });
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) => squash(r.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(" "))).join("\n");
}

export function checkAts(text: string, expect: AtsExpect): AtsResult {
  const flat = squash(text);
  const flatLc = flat.toLowerCase();
  const lines = text.split("\n").map(lc);
  const checks: AtsCheck[] = [];

  const words = flat.match(/\S+/g)?.length ?? 0;
  checks.push({ id: "text", label: "Real text layer", pass: words >= 50, detail: `${words} words extracted` });

  const nameOk = flatLc.includes(lc(expect.name));
  checks.push({ id: "name", label: "Name", pass: nameOk, detail: nameOk ? expect.name : `"${expect.name}" not found` });

  const missingContact = expect.contact.filter((c) => !flatLc.includes(lc(c)));
  checks.push({
    id: "contact",
    label: "Contact details",
    pass: missingContact.length === 0,
    detail: missingContact.length ? `missing or broken: ${missingContact.join(", ")}` : `${expect.contact.length} of ${expect.contact.length} intact`,
  });

  // A heading counts only if it is a line of its own (not glued to body text).
  const headingLine = new Map<string, number>();
  for (const s of expect.sections) {
    const i = lines.indexOf(lc(s.heading));
    if (i >= 0) headingLine.set(s.heading, i);
  }
  const problems: string[] = [];
  for (const s of expect.sections) {
    if (headingLine.has(s.heading)) continue;
    const h = lc(s.heading);
    const spaced = [...h.replace(/\s+/g, "")].join(" ");
    if (lines.some((l) => l.replace(/\s+/g, " ") === spaced)) problems.push(`${s.heading} (letter-spaced: reads as "${spaced.toUpperCase()}")`);
    else if (lines.some((l) => ` ${l} `.includes(` ${h} `))) problems.push(`${s.heading} (shares a line with body text)`);
    else if (lines.join("").replace(/\s+/g, "").includes(h.replace(/\s+/g, ""))) problems.push(`${s.heading} (split across lines)`);
    else problems.push(`${s.heading} (not found)`);
  }
  checks.push({
    id: "headings",
    label: "Section headings",
    pass: problems.length === 0,
    detail: problems.length ? problems.join("; ") : `${expect.sections.length} headings, each on its own line`,
  });

  // Reading order: each section's first entry appears after its own heading
  // and before the next heading in the extracted text (no column interleaving).
  const sortedHeadingLines = [...headingLine.values()].sort((a, b) => a - b);
  const outOfOrder: string[] = [];
  for (const s of expect.sections) {
    if (!s.firstItem) continue;
    const h = headingLine.get(s.heading);
    if (h === undefined) continue; // already reported under headings
    const next = sortedHeadingLines.find((l) => l > h) ?? lines.length;
    // Join the block so an entry title that wraps onto two lines still counts.
    if (!lines.slice(h + 1, next).join(" ").includes(lc(s.firstItem))) outOfOrder.push(s.heading);
  }
  checks.push({
    id: "order",
    label: "Reading order",
    pass: outOfOrder.length === 0,
    detail: outOfOrder.length ? `content not under its heading: ${outOfOrder.join(", ")}` : "every section's content follows its own heading",
  });

  const dates = expect.sections.flatMap((s) => s.dates);
  const missingDates = dates.filter((d) => !flat.includes(squash(d)));
  checks.push({
    id: "dates",
    label: "Dates",
    pass: missingDates.length === 0,
    detail: missingDates.length ? `missing or split: ${missingDates.join("; ")}` : `${dates.length} of ${dates.length} date ranges intact`,
  });

  if (expect.sentence) {
    const ok = flat.includes(squash(expect.sentence));
    checks.push({ id: "sentences", label: "Whole sentences", pass: ok, detail: ok ? "a wrapped bullet reads back as one sentence" : "a wrapped bullet came back broken" });
  }

  return { pass: checks.every((c) => c.pass), checks };
}
