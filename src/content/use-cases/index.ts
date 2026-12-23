import data from "./use-cases.json";
import { msg } from "@/i18n/msg";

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
  /** Meta description, 110–140 characters. */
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
  home: msg("Home"),
  hub: msg("Government exam & ID PDF tools"),
  target: msg("Target"),
  lastVerified: msg("Last verified"),
  officialHeading: msg("Official requirement"),
  officialFor: msg("Applies to"),
  source: msg("Source"),
  officialNote:
    msg("Quoted word for word from the official source. Portals change their rules between cycles, so check the latest notice before you submit."),
  stepsHeading: msg("How to do it in 3 steps"),
  faqHeading: msg("Frequently asked questions"),
  privacyHeading: msg("Your document stays on your device"),
  privacyId:
    msg("ID documents carry your name, photo, date of birth and ID number. This tool opens the file in your browser and processes it there: nothing is uploaded to KissThePDF or anyone else, and nothing is stored after you close the tab. You can switch off your internet after the page loads and it still works."),
  privacyExam:
    msg("Certificates and application documents carry personal details such as your category, address and roll numbers. The file is processed in your browser and never uploaded, stored or seen by anyone, and the page keeps working offline once loaded."),
  relatedHeading: msg("Related pages"),
  groups: { document: msg("ID & certificate documents"), exam: msg("Exam & job application forms"), format: msg("Sizes & formats") } as Record<UseCaseKind, string>,
  hubTitle: "Government Exam & ID PDF Tools – Free, No Upload",
  hubDescription:
    "Tools set to official Indian exam and ID upload rules: compress certificates to the KB limit, mask Aadhaar, JPG to PDF. Nothing uploaded.",
  hubH1: msg("Government exam & ID PDF tools"),
  /** Answer-first: what to do when an exam or ID portal rejects a file. */
  hubIntro:
    msg("To make a certificate or ID document meet an Indian exam or government portal's upload rule, open its page below. Each page sets an existing KissThePDF tool, such as Compress PDF, JPG to PDF, Merge PDF or Redact PDF, to one official rule, quotes that rule word for word from the portal or notice, and shows when it was last checked. Files are processed in your browser and never uploaded."),
  hubEmpty: msg("No pages yet."),
  hubFaqHeading: msg("Questions about exam and ID uploads"),
  /** Shown before these: a generated answer listing the exams and documents covered (see use-case-hub.tsx). */
  hubCoverageQuestion: msg("Which exams and documents have a page?"),
  hubFaqs: [
    {
      question: msg("Where do the size limits on these pages come from?"),
      answer:
        msg("Each page quotes its rule word for word from an official source, such as an information bulletin, a recruitment notification, a regulation or a portal's FAQ, links to that source and shows the date it was last checked. Nothing is paraphrased or estimated, and a page is added only after the rule has been read on the official source."),
    },
    {
      question: msg("What if my exam or document isn't listed?"),
      answer:
        msg("Read the limit in your own notice or on the portal, then use the tool directly: Compress PDF can aim for an exact size in KB, JPG to PDF turns photos of a document into one PDF, and Merge PDF combines several pages into one file."),
    },
    {
      question: msg("Do the official rules change?"),
      answer:
        msg("Yes. Portals can change formats and size limits between application cycles. Each page shows when its rule was last verified; check the latest notice for your cycle before you submit."),
    },
    {
      question: msg("Are my certificates and ID documents uploaded to KissThePDF?"),
      answer:
        msg("No. The file is opened and processed in your browser, and nothing is uploaded, stored or seen by anyone. Once the page has loaded it keeps working even if you switch off your internet."),
    },
  ],
} as const;

export function formatVerified(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
