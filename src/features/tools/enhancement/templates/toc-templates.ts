import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "../../kit/templates/TemplateGallery";
import { DEFAULT_TOC_STYLE, type TocStyle } from "../ops/toc";

/** Contents-page styles for table-of-contents. Each is a full TocStyle plus an entry size. */
export interface TocTemplate extends TemplateMeta {
  fontSize: number;
  style: TocStyle;
}

const t = (meta: TemplateMeta & { fontSize: number }, style: Partial<TocStyle>): TocTemplate => ({
  ...meta,
  style: { ...DEFAULT_TOC_STYLE, ...style },
});

export const TOC_TEMPLATES: TocTemplate[] = [
  t({ id: "standard", name: "Standard", group: msg("Everyday"), description: "Bold chapters, dotted leaders, Helvetica. The tool's default look.", fontSize: 11 }, {}),
  t({ id: "minimal", name: "Minimal", group: msg("Everyday"), description: "Airy slate list with no leaders and no bold, for short documents.", fontSize: 11 }, { titleScale: 1.6, leader: "none", topLevelBold: false, textColor: "#334155", titleColor: "#0f172a", lineSpacing: 2 }),
  t({ id: "compact", name: "Compact index", group: msg("Everyday"), description: "Small type and tight spacing to fit long outlines on fewer pages.", fontSize: 9 }, { titleScale: 1.8, leader: "dashes", lineSpacing: 1.45, indent: 14 }),
  t({ id: "classic-book", name: "Classic book", group: msg("Books"), description: "Centred serif title, plain chapters, dotted leaders and breathing room.", fontSize: 11 }, { family: "Times", titleScale: 2, titleAlign: "center", topLevelBold: false, accentColor: "#6b7280", lineSpacing: 1.8, groupSpacing: 0.4 }),
  t({ id: "novel", name: "Novel", group: msg("Books"), description: "Quiet centred title and spaced capitals for fiction and memoirs.", fontSize: 11 }, { family: "Times", titleScale: 1.6, titleAlign: "center", titleUppercase: true, leader: "none", topLevelBold: false, topLevelUppercase: true, lineSpacing: 2.4 }),
  t({ id: "elegant-serif", name: "Elegant serif", group: msg("Books"), description: "Warm brown title with a gold rule, for cookbooks and gift editions.", fontSize: 11 }, { family: "Times", titleScale: 2.4, titleAlign: "center", titleRule: true, titleColor: "#7c2d12", accentColor: "#a16207", textColor: "#292524", lineSpacing: 1.9, groupSpacing: 0.5 }),
  t({ id: "magazine", name: "Magazine", group: msg("Books"), description: "Huge bold title and rose line leaders for zines and issues.", fontSize: 11 }, { titleScale: 3, leader: "line", accentColor: "#e11d48", titleColor: "#111827", lineSpacing: 2, groupSpacing: 0.6 }),
  t({ id: "academic-thesis", name: "Academic thesis", group: msg("Academic"), description: "CONTENTS in capitals, 1.1-style outline numbering, Times 12 pt.", fontSize: 12 }, { family: "Times", titleScale: 1.4, titleAlign: "center", titleUppercase: true, numbering: "outline", indent: 20, lineSpacing: 1.9, groupSpacing: 0.3, titleColor: "#000000", textColor: "#000000", accentColor: "#000000" }),
  t({ id: "research-paper", name: "Research report", group: msg("Academic"), description: "Roman-numbered sections in small Times, as in technical papers.", fontSize: 10 }, { family: "Times", titleScale: 1.5, titleUppercase: true, numbering: "roman", lineSpacing: 1.6, titleColor: "#000000", textColor: "#000000" }),
  t({ id: "school-project", name: "School project", group: msg("Academic"), description: "Friendly blue centred title with numbered chapters and dots.", fontSize: 12 }, { titleScale: 2, titleAlign: "center", titleColor: "#2563eb", accentColor: "#93c5fd", numbering: "decimal", lineSpacing: 1.9, groupSpacing: 0.4 }),
  t({ id: "course-workbook", name: "Course workbook", group: msg("Academic"), description: "Numbered modules in sky blue with a rule, for training material.", fontSize: 11 }, { titleScale: 2, titleRule: true, titleColor: "#0369a1", accentColor: "#0369a1", numbering: "decimal", lineSpacing: 1.8, groupSpacing: 0.5 }),
  t({ id: "legal-brief", name: "Legal brief", group: msg("Legal"), description: "Capitalised headings with roman numerals, double-spaced, Times 12 pt.", fontSize: 12 }, { family: "Times", titleScale: 1.3, titleAlign: "center", titleUppercase: true, numbering: "roman", topLevelUppercase: true, lineSpacing: 2, titleColor: "#000000", textColor: "#000000", accentColor: "#000000" }),
  t({ id: "legal-contract", name: "Contract clauses", group: msg("Legal"), description: "Numbered clauses in capitals with sub-clauses, for agreements.", fontSize: 11 }, { family: "Times", titleScale: 1.4, titleAlign: "center", titleUppercase: true, numbering: "outline", topLevelUppercase: true, lineSpacing: 1.8, groupSpacing: 0.3, titleColor: "#000000", textColor: "#000000" }),
  t({ id: "government-report", name: "Government report", group: msg("Legal"), description: "Formal serif contents with a rule and numbered chapters.", fontSize: 11 }, { family: "Times", titleScale: 1.6, titleAlign: "center", titleUppercase: true, titleRule: true, numbering: "decimal", accentColor: "#1f2937", lineSpacing: 1.8, groupSpacing: 0.4 }),
  t({ id: "corporate-report", name: "Corporate report", group: msg("Business"), description: "Navy title and rule, numbered sections, numbers right-aligned without leaders.", fontSize: 11 }, { titleScale: 2.2, titleRule: true, titleColor: "#1e3a8a", accentColor: "#1e3a8a", leader: "none", numbering: "decimal", lineSpacing: 1.9, groupSpacing: 0.6 }),
  t({ id: "annual-report", name: "Annual report", group: msg("Business"), description: "Teal capitals with generous gaps between sections.", fontSize: 11 }, { titleScale: 2, titleUppercase: true, titleRule: true, titleColor: "#0f766e", accentColor: "#0f766e", leader: "none", topLevelUppercase: true, lineSpacing: 1.8, groupSpacing: 1 }),
  t({ id: "proposal", name: "Proposal", group: msg("Business"), description: "Teal accents, dashed leaders and numbered sections for pitches.", fontSize: 11 }, { titleScale: 2, titleColor: "#0f766e", accentColor: "#14b8a6", leader: "dashes", numbering: "decimal", lineSpacing: 1.8, groupSpacing: 0.4 }),
  t({ id: "modern-accent", name: "Modern accent", group: msg("Business"), description: "Big violet title, thin line leaders and numbered sections.", fontSize: 11 }, { titleScale: 2.6, titleColor: "#6d28d9", accentColor: "#a78bfa", leader: "line", numbering: "decimal", lineSpacing: 1.9, groupSpacing: 0.8 }),
  t({ id: "portfolio", name: "Portfolio", group: msg("Business"), description: "Oversized title, capitals and no leaders for design portfolios.", fontSize: 11 }, { titleScale: 3, leader: "none", topLevelUppercase: true, titleColor: "#0f172a", lineSpacing: 2.1, groupSpacing: 1 }),
  t({ id: "technical-manual", name: "Technical manual", group: msg("Technical"), description: "Outline numbering (1.2.3), rule under the title, compact Helvetica.", fontSize: 10 }, { titleScale: 1.8, titleRule: true, numbering: "outline", accentColor: "#0f172a", lineSpacing: 1.6, indent: 16 }),
  t({ id: "policy-handbook", name: "Policy handbook", group: msg("Technical"), description: "Blue outline-numbered policies with dots, for HR and compliance.", fontSize: 11 }, { titleScale: 1.9, titleRule: true, titleColor: "#1d4ed8", accentColor: "#1d4ed8", numbering: "outline", lineSpacing: 1.7, groupSpacing: 0.3 }),
  t({ id: "code-docs", name: "Developer docs", group: msg("Technical"), description: "Courier with outline numbers and dashed leaders, for API and code guides.", fontSize: 10 }, { family: "Courier", titleScale: 1.8, numbering: "outline", leader: "dashes", accentColor: "#64748b", lineSpacing: 1.6 }),
  t({ id: "typewriter", name: "Typewriter", group: msg("Technical"), description: "All-Courier contents with a capital title, for scripts and archives.", fontSize: 10 }, { family: "Courier", titleScale: 1.6, titleUppercase: true, topLevelBold: false, lineSpacing: 1.8 }),
];
