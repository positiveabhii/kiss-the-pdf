import data from "./use-cases.json";

/**
 * Use-case landing pages: an existing tool, preset for one official upload
 * requirement (e.g. "NEET category certificate, PDF, 50–300 KB").
 *
 * Every record lives in use-cases.json and must quote its requirement
 * verbatim from an official source (`source_url`) with the date it was last
 * checked (`last_verified`). scripts/validate-use-cases.mjs fails the build on
 * a missing source, a duplicate title, or broken copy. Never add a record
 * whose spec you have not read on the official portal or notice yourself.
 *
 * Pages are served at /<slug> by (app)/[tool]. The hub is
 * /government-exam-pdf-tools.
 */

export type UseCaseKind = "document" | "exam" | "format";
/** Tools a use-case page may embed. They are existing tools, mounted unchanged. */
export type UseCaseToolId = "compress-pdf" | "jpg-to-pdf" | "redact-pdf" | "merge-pdf";

export interface UseCaseCopy {
  /** The full <title>, at most 60 characters (no brand suffix is added). */
  title: string;
  /** Meta description, 140–158 characters. */
  description: string;
  h1: string;
  /** One or two sentences shown under the H1, above the tool. */
  intro: string;
  /** Exactly three. */
  steps: { name: string; text: string }[];
  /** Exactly five, specific to this page. */
  faqs: { question: string; answer: string }[];
  /** Overrides the default privacy note for this kind of page. */
  privacy?: string;
}

export interface UseCase {
  slug: string;
  kind: UseCaseKind;
  /** The document (Aadhaar, PAN…) or exam (NEET, SSC CGL…) the page is about. */
  document?: string;
  exam?: string;
  tool: UseCaseToolId;
  /** Props for the tool component, e.g. a compress target. */
  tool_props?: Record<string, string | number | boolean>;
  target: { format: string; min_kb?: number; max_kb?: number; label: string };
  /** What the requirement applies to, e.g. "PwBD certificate". */
  requirement_item: string;
  /** Verbatim from the official source. Never paraphrased or translated. */
  requirement_text: string;
  source_url: string;
  source_title: string;
  /** ISO date (YYYY-MM-DD) the source was last read. */
  last_verified: string;
  related: string[];
  copy: UseCaseCopy;
}

export const HUB_SLUG = "government-exam-pdf-tools";
export const HUB_PATH = `/${HUB_SLUG}`;

export const useCases: UseCase[] = data as UseCase[];

export function getUseCase(slug: string): UseCase | undefined {
  return useCases.find((u) => u.slug === slug);
}

/** Public path of a use-case page (or the hub, with no slug). */
export function casePath(slug: string = HUB_SLUG): string {
  return `/${slug}`;
}

/** UI strings for the use-case pages and hub. */
export const UC_TEXT = {
  home: "Home",
  hub: "Government exam & ID PDF tools",
  target: "Target",
  lastVerified: "Last verified",
  officialHeading: "Official requirement",
  officialFor: "Applies to",
  source: "Source",
  officialNote:
    "Quoted word for word from the official source. Portals change their rules between cycles, so check the latest notice before you submit.",
  stepsHeading: "How to do it in 3 steps",
  faqHeading: "Frequently asked questions",
  privacyHeading: "Your document stays on your device",
  privacyId:
    "ID documents carry your name, photo, date of birth and ID number. This tool opens the file in your browser and processes it there: nothing is uploaded to KissThePDF or anyone else, and nothing is stored after you close the tab. You can switch off your internet after the page loads and it still works.",
  privacyExam:
    "Certificates and application documents carry personal details such as your category, address and roll numbers. The file is processed in your browser and never uploaded, stored or seen by anyone, and the page keeps working offline once loaded.",
  relatedHeading: "Related pages",
  groups: { document: "ID & certificate documents", exam: "Exam & job application forms", format: "Sizes & formats" } as Record<UseCaseKind, string>,
  hubTitle: "Government Exam & ID PDF Tools – Free, No Upload",
  hubDescription:
    "Free tools set to official Indian exam and ID upload rules: compress certificates to the exact KB limit, mask Aadhaar, convert JPG to PDF. Nothing uploaded.",
  hubH1: "Government exam & ID PDF tools",
  hubIntro:
    "Each page below opens an existing KissThePDF tool already set for one official upload rule, quotes that rule word for word from the portal or notice, and says when it was last checked. Files are processed in your browser and never uploaded.",
  hubEmpty: "No pages yet.",
} as const;

export function formatVerified(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
