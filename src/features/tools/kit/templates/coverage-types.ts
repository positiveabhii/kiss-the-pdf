/**
 * Template coverage, tool by tool. Every tool id on the site has an entry in
 * exactly one coverage/<area>.ts file:
 *
 * - `templates`: how many ready-made templates the tool ships (at least 20 for
 *   a generator) and the file that defines them (for the test to check).
 * - `none`: one line on why the tool has no templates (it doesn't generate a
 *   designed output: converters, calculators, validators, timers…).
 *
 * Preset variant pages inherit their base tool's entry.
 */
export type TemplateCoverage = { templates: number; source: string } | { none: string };

/** Shared reasons for tools that don't generate a designed output. */
export const NO_TEMPLATES = {
  pdfOperation: "Changes an existing PDF exactly as you choose; there is no designed output to template.",
  convert: "A file conversion: the output is your own content in another format.",
  calculator: "A calculator: the result is a number, not a designed document.",
  textTransform: "Transforms text you paste; the output is your text, not a layout.",
  validator: "Checks or inspects input; nothing is generated to style.",
  security: "Security tool: output is a key, hash or encrypted file, which must not be decorated.",
  reference: "A reference or lookup page.",
  timer: "A live timer or audio tool.",
  random: "Generates random values; a template would bias the result.",
  ai: "An AI reading tool: its output is an answer about your document.",
  viewer: "Shows or edits your own content without generating a new design.",
} as const;
