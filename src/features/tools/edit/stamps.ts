/**
 * Business stamps for the PDF editor (Approved, Paid, Received on a date,
 * Sign here…). A stamp is a vector object: its outline is SVG path data and
 * its words are standard-font text, so the on-screen view (ObjectView) and
 * the exported PDF (export.ts) draw exactly the same primitives from
 * `stampLayout`. Pure: no DOM, no React.
 *
 * All designs are original: plain geometric frames in a single ink colour.
 */

import { msg } from "@/i18n/msg";

export type StampStyle = "box" | "double" | "seal" | "solid" | "tab" | "bar";
export type StampFont = "Helvetica" | "Times";

export interface StampTemplate {
  id: string;
  name: string;
  group: "Approval" | "Finance" | "Document status" | "Signing";
  description: string;
  style: StampStyle;
  label: string;
  /** Second line. "{date}" becomes today's date when the stamp is placed. */
  sub?: string;
  color: string;
  /** Text colour on filled styles (solid, tab). */
  textColor?: string;
  font?: StampFont;
  /** Natural size in points. */
  w: number;
  h: number;
  tags?: string[];
}

const RED = "#c81e1e";
const GREEN = "#15803d";
const BLUE = "#1d4ed8";
const NAVY = "#1e3a8a";
const AMBER = "#b45309";
const SLATE = "#334155";
const VIOLET = "#6d28d9";

export const STAMP_TEMPLATES: StampTemplate[] = [
  // Approval
  { id: "approved", name: "Approved", group: msg("Approval"), description: "Sign-off on a quote, design or request.", style: "box", label: "APPROVED", color: GREEN, w: 150, h: 44 },
  { id: "approved-dated", name: "Approved with date", group: msg("Approval"), description: "Approval with the day it was given.", style: "double", label: "APPROVED", sub: "{date}", color: GREEN, w: 160, h: 60, tags: ["date"] },
  { id: "rejected", name: "Rejected", group: msg("Approval"), description: "Return a claim, invoice or application.", style: "box", label: "REJECTED", color: RED, w: 150, h: 44 },
  { id: "not-approved", name: "Not approved", group: msg("Approval"), description: "A firm no on a proposal or change request.", style: "double", label: "NOT APPROVED", color: RED, w: 190, h: 48 },
  { id: "reviewed", name: "Reviewed", group: msg("Approval"), description: "Mark a document as read and checked by you.", style: "double", label: "REVIEWED", sub: "{date}", color: BLUE, w: 160, h: 60, tags: ["date"] },
  { id: "verified", name: "Verified seal", group: msg("Approval"), description: "Round seal for checked records and certificates.", style: "seal", label: "VERIFIED", sub: "{date}", color: GREEN, font: "Times", w: 120, h: 120, tags: ["round", "circle"] },
  { id: "checked", name: "Checked", group: msg("Approval"), description: "Quality or audit check done.", style: "box", label: "CHECKED", color: BLUE, w: 140, h: 44 },
  { id: "completed", name: "Completed", group: msg("Approval"), description: "Work order, checklist or task finished.", style: "solid", label: "COMPLETED", color: GREEN, textColor: "#ffffff", w: 160, h: 40 },
  { id: "pending", name: "Pending", group: msg("Approval"), description: "Waiting for a decision or a missing document.", style: "box", label: "PENDING", color: AMBER, w: 140, h: 44 },
  { id: "for-review", name: "For review", group: msg("Approval"), description: "Send a draft round for comments.", style: "bar", label: "FOR REVIEW", color: AMBER, w: 170, h: 46 },

  // Finance
  { id: "paid", name: "Paid", group: msg("Finance"), description: "Settled invoice or bill, with the payment date.", style: "double", label: "PAID", sub: "{date}", color: GREEN, w: 140, h: 64, tags: ["invoice", "date"] },
  { id: "received", name: "Received on date", group: msg("Finance"), description: "Inward stamp for letters, bills and deliveries.", style: "double", label: "RECEIVED", sub: "{date}", color: BLUE, w: 160, h: 60, tags: ["inward", "date"] },
  { id: "received-seal", name: "Received seal", group: msg("Finance"), description: "Round inward seal for an office or reception desk.", style: "seal", label: "RECEIVED", sub: "{date}", color: NAVY, font: "Times", w: 120, h: 120, tags: ["round", "date"] },
  { id: "posted", name: "Posted", group: msg("Finance"), description: "Entry posted to the ledger.", style: "box", label: "POSTED", sub: "{date}", color: NAVY, w: 140, h: 58, tags: ["ledger", "accounts"] },
  { id: "entered", name: "Entered", group: msg("Finance"), description: "Recorded in the books or the system.", style: "bar", label: "ENTERED", sub: "{date}", color: SLATE, w: 150, h: 58, tags: ["accounts"] },
  { id: "void", name: "Void", group: msg("Finance"), description: "Cancel a cheque, receipt or invoice.", style: "box", label: "VOID", color: RED, w: 120, h: 50 },
  { id: "overdue", name: "Overdue", group: msg("Finance"), description: "Payment reminder on an unpaid invoice.", style: "solid", label: "OVERDUE", color: RED, textColor: "#ffffff", w: 140, h: 40, tags: ["invoice", "reminder"] },

  // Document status
  { id: "draft", name: "Draft", group: msg("Document status"), description: "Not final yet: contracts, reports, policies.", style: "box", label: "DRAFT", color: SLATE, w: 120, h: 44 },
  { id: "final", name: "Final", group: msg("Document status"), description: "The agreed, final version.", style: "solid", label: "FINAL", color: SLATE, textColor: "#ffffff", w: 110, h: 38 },
  { id: "confidential", name: "Confidential", group: msg("Document status"), description: "Limit who may read or forward it.", style: "double", label: "CONFIDENTIAL", color: RED, w: 200, h: 48 },
  { id: "copy", name: "Copy", group: msg("Document status"), description: "Mark a duplicate set as a copy.", style: "box", label: "COPY", color: SLATE, w: 110, h: 44 },
  { id: "original", name: "Original seal", group: msg("Document status"), description: "Round seal for the original of a signed set.", style: "seal", label: "ORIGINAL", color: NAVY, font: "Times", w: 116, h: 116, tags: ["round"] },
  { id: "duplicate", name: "Duplicate", group: msg("Document status"), description: "Second copy of a receipt or certificate.", style: "bar", label: "DUPLICATE", color: SLATE, w: 160, h: 42 },
  { id: "sample", name: "Sample", group: msg("Document status"), description: "Specimen documents and demo forms.", style: "box", label: "SAMPLE", color: VIOLET, w: 130, h: 44, tags: ["specimen"] },
  { id: "urgent", name: "Urgent", group: msg("Document status"), description: "Needs attention today.", style: "solid", label: "URGENT", color: RED, textColor: "#ffffff", w: 120, h: 38 },
  { id: "internal", name: "Internal use only", group: msg("Document status"), description: "Keep inside the organisation.", style: "double", label: "INTERNAL USE ONLY", color: SLATE, w: 220, h: 46 },
  { id: "do-not-copy", name: "Do not copy", group: msg("Document status"), description: "Ask readers not to photocopy or forward.", style: "box", label: "DO NOT COPY", color: RED, w: 170, h: 44 },

  // Signing
  { id: "sign-here", name: "Sign here", group: msg("Signing"), description: "Flag pointing at the signature line.", style: "tab", label: "SIGN HERE", color: "#facc15", textColor: "#1f2937", w: 120, h: 30, tags: ["arrow", "flag"] },
  { id: "initial-here", name: "Initial here", group: msg("Signing"), description: "Flag for initials on each page.", style: "tab", label: "INITIAL HERE", color: "#fb923c", textColor: "#1f2937", w: 130, h: 30, tags: ["arrow", "flag"] },
  { id: "date-here", name: "Date here", group: msg("Signing"), description: "Flag for the date beside a signature.", style: "tab", label: "DATE HERE", color: "#7dd3fc", textColor: "#0f172a", w: 116, h: 30, tags: ["arrow", "flag"] },
  { id: "signed", name: "Signed", group: msg("Signing"), description: "Show a page has been signed, with the date.", style: "box", label: "SIGNED", sub: "{date}", color: NAVY, w: 140, h: 58, tags: ["date"] },
];

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** "03 DEC 2026": unambiguous in every locale and pure ASCII (standard fonts). */
export function formatStampDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function resolveStampText(text: string | undefined, now: Date): string {
  return (text ?? "").replace(/\{date\}/g, formatStampDate(now));
}

// ---------------------------------------------------------------- layout

export interface StampLook {
  style: StampStyle;
  label: string;
  sub: string;
  color: string;
  textColor: string;
  font: StampFont;
  w: number;
  h: number;
}

/** Width of `text` in bold `font` at `size` points. */
export type StampMeasure = (text: string, font: StampFont, size: number) => number;

/** Visual coordinates inside the stamp box: origin top-left, y down, points. */
export type StampPrim =
  | { kind: "path"; d: string; fill: string | null; stroke: string | null; width: number }
  | { kind: "text"; text: string; x: number; baseline: number; size: number; font: StampFont; color: string; width: number };

const f = (n: number) => (Math.round(n * 100) / 100).toString();
const K = 0.5523; // cubic Bézier circle constant

/** Rounded rectangle as cubic Béziers (no arcs: every PDF path parser takes them). */
export function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  const c = rr * (1 - K);
  return [
    `M${f(x + rr)} ${f(y)}`,
    `L${f(x + w - rr)} ${f(y)}`,
    `C${f(x + w - c)} ${f(y)} ${f(x + w)} ${f(y + c)} ${f(x + w)} ${f(y + rr)}`,
    `L${f(x + w)} ${f(y + h - rr)}`,
    `C${f(x + w)} ${f(y + h - c)} ${f(x + w - c)} ${f(y + h)} ${f(x + w - rr)} ${f(y + h)}`,
    `L${f(x + rr)} ${f(y + h)}`,
    `C${f(x + c)} ${f(y + h)} ${f(x)} ${f(y + h - c)} ${f(x)} ${f(y + h - rr)}`,
    `L${f(x)} ${f(y + rr)}`,
    `C${f(x)} ${f(y + c)} ${f(x + c)} ${f(y)} ${f(x + rr)} ${f(y)}`,
    "Z",
  ].join(" ");
}

export function ellipsePath(cx: number, cy: number, rx: number, ry: number): string {
  const kx = rx * K;
  const ky = ry * K;
  return [
    `M${f(cx - rx)} ${f(cy)}`,
    `C${f(cx - rx)} ${f(cy - ky)} ${f(cx - kx)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)}`,
    `C${f(cx + kx)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ky)} ${f(cx + rx)} ${f(cy)}`,
    `C${f(cx + rx)} ${f(cy + ky)} ${f(cx + kx)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)}`,
    `C${f(cx - kx)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ky)} ${f(cx - rx)} ${f(cy)}`,
    "Z",
  ].join(" ");
}

/**
 * The stamp's frame and words for a box of `look.w × look.h` points. Text is
 * sized to fit the frame (by the real font metrics passed in), so a stamp
 * stays legible at any size it's resized to.
 */
export function stampLayout(look: StampLook, measure: StampMeasure): StampPrim[] {
  const { w, h, color, style, font } = look;
  const label = look.label.trim();
  const sub = look.sub.trim();
  const m = Math.min(w, h);
  const sw = Math.max(0.8, m * 0.06);
  const out: StampPrim[] = [];
  const ink = style === "solid" || style === "tab" ? look.textColor : color;

  // Text area (visual box) per style.
  let tx = 0;
  let ty = 0;
  let tw = w;
  let th = h;

  switch (style) {
    case "box": {
      out.push({ kind: "path", d: roundedRectPath(sw / 2, sw / 2, w - sw, h - sw, m * 0.16), fill: null, stroke: color, width: sw });
      tx = sw * 2.2;
      ty = sw * 1.6;
      tw = w - tx * 2;
      th = h - ty * 2;
      break;
    }
    case "double": {
      const outer = sw * 1.1;
      out.push({ kind: "path", d: roundedRectPath(outer / 2, outer / 2, w - outer, h - outer, m * 0.12), fill: null, stroke: color, width: outer });
      const gap = outer * 2.1;
      const thin = Math.max(0.5, outer * 0.38);
      out.push({ kind: "path", d: roundedRectPath(gap, gap, w - gap * 2, h - gap * 2, m * 0.06), fill: null, stroke: color, width: thin });
      tx = gap + sw * 1.4;
      ty = gap + sw * 0.8;
      tw = w - tx * 2;
      th = h - ty * 2;
      break;
    }
    case "seal": {
      const rx = w / 2;
      const ry = h / 2;
      const outer = sw * 0.9;
      out.push({ kind: "path", d: ellipsePath(rx, ry, rx - outer / 2, ry - outer / 2), fill: null, stroke: color, width: outer });
      const inset = outer * 2.4;
      const thin = Math.max(0.5, outer * 0.4);
      out.push({ kind: "path", d: ellipsePath(rx, ry, rx - inset, ry - inset), fill: null, stroke: color, width: thin });
      // A band across the middle holds the words.
      const bandW = (rx - inset) * 1.84;
      const bandH = h * (sub ? 0.38 : 0.26);
      const by = ry - bandH / 2;
      const bx = rx - bandW / 2;
      out.push({ kind: "path", d: `M${f(bx)} ${f(by)} L${f(bx + bandW)} ${f(by)} M${f(bx)} ${f(by + bandH)} L${f(bx + bandW)} ${f(by + bandH)}`, fill: null, stroke: color, width: thin });
      // Small marks above and below the band.
      const dot = m * 0.035;
      for (const dy of [-1, 1]) {
        const cy = ry + dy * (bandH / 2 + (ry - inset - bandH / 2) / 2);
        for (const dx of [-1, 0, 1]) out.push({ kind: "path", d: ellipsePath(rx + dx * dot * 4, cy, dot, dot), fill: color, stroke: null, width: 0 });
      }
      tx = bx + sw * 0.6;
      tw = bandW - sw * 1.2;
      ty = by + bandH * 0.12;
      th = bandH * 0.76;
      break;
    }
    case "solid": {
      out.push({ kind: "path", d: roundedRectPath(0, 0, w, h, m * 0.2), fill: color, stroke: null, width: 0 });
      tx = m * 0.3;
      ty = h * 0.18;
      tw = w - tx * 2;
      th = h - ty * 2;
      break;
    }
    case "tab": {
      const tip = Math.min(h * 0.55, w * 0.3);
      out.push({
        kind: "path",
        d: `M0 ${f(h / 2)} L${f(tip)} 0 L${f(w)} 0 L${f(w)} ${f(h)} L${f(tip)} ${f(h)} Z`,
        fill: color,
        stroke: null,
        width: 0,
      });
      tx = tip + h * 0.1;
      ty = h * 0.2;
      tw = w - tx - h * 0.25;
      th = h - ty * 2;
      break;
    }
    case "bar": {
      const t = Math.max(0.8, m * 0.08);
      out.push({ kind: "path", d: `M0 ${f(t / 2)} L${f(w)} ${f(t / 2)} M0 ${f(h - t / 2)} L${f(w)} ${f(h - t / 2)}`, fill: null, stroke: color, width: t });
      tx = 0;
      ty = t * 2;
      tw = w;
      th = h - t * 4;
      break;
    }
  }

  const fit = (text: string, maxW: number, maxH: number) => {
    const w1 = measure(text, font, 1);
    return Math.max(2, Math.min(maxH, w1 > 0 ? maxW / w1 : maxH));
  };
  const put = (text: string, size: number, top: number, boxH: number) => {
    const width = measure(text, font, size);
    // Cap height ≈ 0.72 em for Helvetica/Times bold: centre the capitals in the box.
    const baseline = top + boxH / 2 + size * 0.36;
    out.push({ kind: "text", text, x: tx + tw / 2 - width / 2, baseline, size, font, color: ink, width });
  };

  if (label && sub) {
    const labelH = th * 0.58;
    const subH = th - labelH;
    const ls = fit(label, tw * 0.92, labelH * 0.92);
    const ss = Math.min(fit(sub, tw * 0.9, subH * 0.8), ls * 0.62);
    put(label, ls, ty, labelH);
    put(sub, ss, ty + labelH, subH);
  } else if (label || sub) {
    const text = label || sub;
    put(text, fit(text, tw * 0.92, th * 0.74), ty, th);
  }
  return out;
}

export function lookFromTemplate(t: StampTemplate, now: Date): Omit<StampLook, "w" | "h"> {
  return {
    style: t.style,
    label: resolveStampText(t.label, now),
    sub: resolveStampText(t.sub, now),
    color: t.color,
    textColor: t.textColor ?? "#ffffff",
    font: t.font ?? "Helvetica",
  };
}
