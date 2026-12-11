import manifest from "../../public/templates/templates.json";

export type TemplateCategory = "Money" | "Business" | "Students" | "Work" | "Home";

export interface TemplateFaq {
  question: string;
  answer: string;
}

export interface TemplateRelatedTool {
  label: string;
  href: string;
}

export interface SpreadsheetTemplate {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  category: TemplateCategory;
  keywords: string[];
  size: string;
  sizeBytes: number;
  google_sheet_id: string;
  primarySheet: string;
  hasDisclaimer: boolean;
  disclaimerText: string;
  relatedTools: TemplateRelatedTool[];
  steps: string[];
  faqs: TemplateFaq[];
  updated: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = ["Money", "Business", "Students", "Work", "Home"];

export const CATEGORY_SUMMARIES: Record<TemplateCategory, string> = {
  Money: "Budgets, EMIs, SIPs, net worth, tax comparisons, and rupee savings trackers.",
  Business: "GST invoices, quotations, purchase orders, ledgers, cash books, and payroll.",
  Students: "Study timetables, syllabus trackers, mock test logs, CGPA, and assignments.",
  Work: "Habit trackers, project timelines, job pipelines, content calendars, and meeting logs.",
  Home: "Household splitters, meal plans, workout logs, rent/HRA receipts, and payslips.",
};

const ALL_TEMPLATES = manifest as SpreadsheetTemplate[];

export function getAllTemplates(): SpreadsheetTemplate[] {
  return ALL_TEMPLATES;
}

export function getTemplate(slug: string): SpreadsheetTemplate | undefined {
  return ALL_TEMPLATES.find((t) => t.slug === slug);
}

export function getTemplatesByCategory(): { category: TemplateCategory; summary: string; items: SpreadsheetTemplate[] }[] {
  return TEMPLATE_CATEGORIES.map((category) => ({
    category,
    summary: CATEGORY_SUMMARIES[category],
    items: ALL_TEMPLATES.filter((t) => t.category === category),
  })).filter((group) => group.items.length > 0);
}

export function templatePath(slug?: string): string {
  return slug ? `/templates/${slug}` : "/templates";
}

export function googleSheetCopyUrl(sheetId?: string): string | null {
  return sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/copy` : null;
}
