/** Shared one-line reasons for tools that deliberately don't offer AI (see coverage.ts). */
export const NONE = {
  pdfStructure: "Exact page operations: the result is fully determined by your choices, so AI adds nothing.",
  pdfGeometry: "Page size, margins and rotation are exact settings; a model would only guess them.",
  imageConvert: "A straight file conversion with no text to write or understand.",
  manualPlacement: "You place this on the page yourself; there is nothing for AI to write or decide.",
  pdfSecurity: "Security operation on your file. Passwords and protected documents are never sent to a third party.",
  secret: "Generates or handles secrets (passwords, keys, codes). Sending them to an AI provider would weaken them, so AI is deliberately not offered.",
  cryptoFile: "Encryption and integrity checks must be exact and private; AI has no role and the data must stay on your device.",
  formula: "A formula-based calculator: the answer is exact, and AI could only add mistakes.",
  exactConvert: "An exact, reversible conversion. A model would be slower and could get it wrong.",
  reference: "A reference or lookup table with verified data; AI answers could be out of date or wrong.",
  timer: "A live timer or audio tool; there is nothing for AI to do.",
  random: "Uses your browser's secure random generator; AI output is not random and would bias the result.",
  measure: "Measures or reads something from your device or file exactly; AI can't improve a measurement.",
  visualControls: "A handful of visual controls with an instant preview; dragging a slider is faster than describing it.",
  deterministicFormat: "A deterministic formatter: the same input always gives the same output, which AI can't guarantee.",
} as const;
