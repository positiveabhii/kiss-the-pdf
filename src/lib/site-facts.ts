import { tools } from "@/config/tools";
import { CATEGORIES, isPdfCategory } from "@/config/categories";
import { AI_COVERAGE } from "@/features/tools/ai-kit/coverage";
import { UPLOAD_LIMITS } from "@/features/pdf/utils/upload-limits";

/**
 * Numbers and dates the site states about itself, computed from the data so
 * pages, metadata and llms.txt can never disagree with each other. Server
 * only (it imports the full tool list); client components get counts from
 * `useToolIndex()` instead.
 */

/** Every tool page (preset pages not counted). */
export const TOOL_COUNT = tools.length;
/** Tools in the PDF categories (the PDF toolkit), so the count always equals the sum of those categories. */
export const PDF_TOOL_COUNT = tools.filter((t) => isPdfCategory(t.category)).length;
/** Tools outside the PDF categories (invoices, fonts, developer, privacy and so on). */
export const OTHER_TOOL_COUNT = TOOL_COUNT - PDF_TOOL_COUNT;
/** Categories that have at least one tool. */
export const CATEGORY_COUNT = CATEGORIES.filter((c) => tools.some((t) => t.category === c)).length;
/** Tools that offer optional bring-your-own-key AI actions. */
export const AI_TOOL_COUNT = tools.filter((t) => {
  const c = AI_COVERAGE[t.id];
  return !!c && "ai" in c;
}).length;

const mb = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;
/** Largest PDF most PDF tools open (a memory guard in the browser, not a server limit). */
export const PDF_SIZE_LIMIT = mb(UPLOAD_LIMITS.maxPdfSizeBytes);
/** Largest single image the image tools accept. */
export const IMAGE_SIZE_LIMIT = mb(UPLOAD_LIMITS.maxImageSizeBytes);

/** One true sentence about file-size limits, used everywhere the question comes up. */
export const FILE_SIZE_STATEMENT = `Nothing is uploaded, so there is no server limit. To keep your browser from running out of memory, most PDF tools open files up to ${PDF_SIZE_LIMIT} each and image tools take images up to ${IMAGE_SIZE_LIMIT}; other tools are limited only by your device's memory.`;

/**
 * Last review of the site-wide page copy (tool page template, home, policies).
 * A tool's own `updated` date wins over this on its page.
 */
export const CONTENT_REVIEWED = "2026-12-04";

/** "4 December 2026" (en-GB, UTC so the build machine's timezone can't shift it). */
export function formatDate(iso: string, tag: string = "en-GB"): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(tag === "en" ? "en-GB" : tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** The tool count as the site's headlines say it: "400+" style once there are 400 or more, the exact number below that. */
export const TOOL_COUNT_LABEL = TOOL_COUNT >= 400 ? `${Math.floor(TOOL_COUNT / 100) * 100}+` : String(TOOL_COUNT);
