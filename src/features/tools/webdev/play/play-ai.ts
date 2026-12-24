/**
 * AI actions for the HTML/CSS/JS playground and HTML to PDF. Pure factories,
 * tested in play-ai.test.ts with mocked provider replies.
 */

import { asObject, dataBlock, defineAiAction, optString } from "@/features/tools/ai-kit/core";
import { AiError } from "@/features/tools/ai-kit/providers";
import { msg } from "@/i18n/msg";

export interface PlaygroundCode {
  html: string;
  css: string;
  js: string;
}

/** Validate `{ html, css, js }`; at least one must have content. */
export function parsePlayground(v: unknown): PlaygroundCode {
  const o = asObject(v, "the HTML, CSS and JavaScript");
  const out = { html: optString(o.html), css: optString(o.css), js: optString(o.js) };
  if (!out.html.trim() && !out.css.trim() && !out.js.trim()) {
    throw new AiError(msg("The model returned no code. Try again with a more detailed description."), "format");
  }
  return out;
}

/** "Write with AI": build or change the playground's code from a description. Applied into the three editors. */
export function writePlayground(getCode: () => PlaygroundCode, apply: (code: PlaygroundCode) => void) {
  return defineAiAction({
    id: "write",
    label: msg("Write code"),
    description: msg("Describe what to build or change. Your current HTML, CSS and JS are sent so the model can edit them; the answer replaces the three editors."),
    input: {
      label: msg("Describe what to build or change"),
      required: true,
      placeholder: msg("e.g. a pricing table with three plans and a monthly/yearly toggle"),
      examples: ["A responsive card grid with hover effects", "A to-do list that saves to localStorage", "Make the current page dark mode", "A countdown timer to New Year"],
    },
    system: [
      "You write small, self-contained front-end demos for a live HTML/CSS/JavaScript playground that runs in a sandboxed iframe.",
      "`html` is the body markup only (no <html>, <head>, <style> or <script> tags); `css` is a plain stylesheet; `js` is plain browser JavaScript (no imports, no frameworks, no external URLs).",
      "When the user asks to change existing code, keep what they didn't ask to change. Use accessible markup and readable, commented code.",
    ].join(" "),
    prompt: (request) => {
      const code = getCode();
      const hasCode = Boolean(code.html.trim() || code.css.trim() || code.js.trim());
      return [
        `Request: ${request}`,
        hasCode ? "Current code (edit it if the request is a change; replace it if the request is something new):" : "The editors are empty.",
        hasCode ? dataBlock("HTML", code.html, 20_000) : "",
        hasCode ? dataBlock("CSS", code.css, 20_000) : "",
        hasCode ? dataBlock("JavaScript", code.js, 20_000) : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: { html: { type: "string" }, css: { type: "string" }, js: { type: "string" }, summary: { type: "string" } },
        required: ["html", "css", "js"],
      },
      parse: parsePlayground,
    },
    apply,
    applyLabel: msg("Put in the editors"),
    maxOutput: 12000,
    effort: "medium",
  });
}

/** Validate `{ html }` for HTML to PDF. */
export function parseDocumentHtml(v: unknown): string {
  const html = optString(asObject(v, "the HTML").html);
  if (!/<[a-z]/i.test(html)) throw new AiError(msg("The model's reply didn't contain HTML. Try again."), "format");
  return html;
}

/** "Write HTML": a printable document from a description (or a change to the current one). */
export function writeDocumentHtml(getHtml: () => string, apply: (html: string) => void) {
  return defineAiAction({
    id: "write",
    label: msg("Write HTML"),
    description: msg("Describe the document. The current HTML is sent too, so you can also ask for changes; the answer replaces the HTML box."),
    input: {
      label: msg("Describe the document"),
      required: true,
      placeholder: msg("e.g. a one-page certificate of completion for a React course"),
      examples: ["A one-page CV with two columns", "A meeting agenda for Monday 10:00", "A rent receipt with a signature line", "Make the current page fit on one A4 page"],
    },
    system: [
      "You write complete, print-ready HTML documents that will be saved as PDF with the browser's print dialog.",
      "Return one full document with <!doctype html>, a <title> and all CSS in a <style> tag. No <script>, no external fonts, images or stylesheets: the tool removes scripts and blocks remote files.",
      "Design for paper: real units (mm or pt), page-break-inside: avoid on tables and cards, sensible margins, readable sizes. Use placeholder text in [square brackets] for details the user didn't give.",
    ].join(" "),
    prompt: (request) => {
      const html = getHtml();
      return [`Request: ${request}`, html.trim() ? `Current HTML (edit it if the request is a change):\n${dataBlock("HTML", html, 40_000)}` : ""]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { html: { type: "string" } }, required: ["html"] },
      parse: parseDocumentHtml,
    },
    apply,
    applyLabel: msg("Use this HTML"),
    maxOutput: 12000,
    effort: "medium",
  });
}
