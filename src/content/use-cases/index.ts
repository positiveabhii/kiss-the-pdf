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
 * English pages are served at /<slug> by (app)/[tool], Hindi pages at
 * /hi/<slug> by i18n/[lang]/[tool]. The hub is /government-exam-pdf-tools.
 */

export type UseCaseKind = "document" | "exam" | "format";
export type UseCaseLocale = "en" | "hi";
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
  en: UseCaseCopy;
  hi?: UseCaseCopy;
}

export const HUB_SLUG = "government-exam-pdf-tools";
export const HUB_PATH = `/${HUB_SLUG}`;

export const useCases: UseCase[] = data as UseCase[];

export function getUseCase(slug: string): UseCase | undefined {
  return useCases.find((u) => u.slug === slug);
}

/** The pages that exist in a locale (English: all; Hindi: those with Hindi copy). */
export function useCasesIn(locale: UseCaseLocale): UseCase[] {
  return locale === "en" ? useCases : useCases.filter((u) => u.hi);
}

export function useCaseCopy(u: UseCase, locale: UseCaseLocale): UseCaseCopy | undefined {
  return locale === "en" ? u.en : u.hi;
}

/** Public path of a use-case page (or the hub, with no slug) in a locale. */
export function useCasePath(locale: UseCaseLocale, slug: string = HUB_SLUG): string {
  return locale === "en" ? `/${slug}` : `/${locale}/${slug}`;
}

/** UI strings for the use-case pages and hub. Official requirement text is never translated. */
export const UC_TEXT = {
  en: {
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
    openTool: "Open the full {name} tool",
    otherLanguage: "हिन्दी में पढ़ें",
    groups: { document: "ID & certificate documents", exam: "Exam & job application forms", format: "Sizes & formats" } as Record<UseCaseKind, string>,
    hubTitle: "Government Exam & ID PDF Tools – Free, No Upload",
    hubDescription:
      "Free tools set to official Indian exam and ID upload rules: compress certificates to the exact KB limit, mask Aadhaar, convert JPG to PDF. Nothing uploaded.",
    hubH1: "Government exam & ID PDF tools",
    hubIntro:
      "Each page below opens an existing KissThePDF tool already set for one official upload rule, quotes that rule word for word from the portal or notice, and says when it was last checked. Files are processed in your browser and never uploaded.",
    hubEmpty: "No pages yet.",
    hubVerified: "verified {date}",
  },
  hi: {
    home: "होम",
    hub: "सरकारी परीक्षा व पहचान-पत्र PDF टूल",
    target: "लक्ष्य",
    lastVerified: "अंतिम जाँच",
    officialHeading: "आधिकारिक शर्त",
    officialFor: "किस पर लागू",
    source: "स्रोत",
    officialNote:
      "यह शर्त आधिकारिक स्रोत से शब्दशः (मूल अंग्रेज़ी में) ली गई है। पोर्टल हर साल नियम बदल सकते हैं, इसलिए जमा करने से पहले नई अधिसूचना ज़रूर देखें।",
    stepsHeading: "3 आसान चरणों में करें",
    faqHeading: "अक्सर पूछे जाने वाले सवाल",
    privacyHeading: "आपका दस्तावेज़ आपके डिवाइस पर ही रहता है",
    privacyId:
      "पहचान-पत्र में आपका नाम, फ़ोटो, जन्मतिथि और नंबर होता है। यह टूल फ़ाइल को आपके ब्राउज़र में ही खोलता और प्रोसेस करता है: न KissThePDF पर, न कहीं और कुछ अपलोड होता है, और टैब बंद करने के बाद कुछ सेव नहीं रहता। पेज खुलने के बाद इंटरनेट बंद कर दें, तब भी यह काम करता है।",
    privacyExam:
      "सर्टिफ़िकेट और आवेदन के दस्तावेज़ों में आपकी श्रेणी, पता और रोल नंबर जैसी निजी जानकारी होती है। फ़ाइल आपके ब्राउज़र में ही प्रोसेस होती है, कभी अपलोड या सेव नहीं होती, और पेज खुलने के बाद ऑफ़लाइन भी चलता है।",
    relatedHeading: "संबंधित पेज",
    openTool: "पूरा {name} टूल खोलें",
    otherLanguage: "Read in English",
    groups: { document: "पहचान-पत्र और सर्टिफ़िकेट", exam: "परीक्षा और नौकरी के आवेदन फ़ॉर्म", format: "साइज़ और फ़ॉर्मेट" } as Record<UseCaseKind, string>,
    hubTitle: "सरकारी परीक्षा व पहचान-पत्र PDF टूल – फ्री, बिना अपलोड",
    hubDescription:
      "भारतीय परीक्षा और पहचान-पत्र के आधिकारिक अपलोड नियमों के अनुसार सेट किए गए फ्री टूल: सर्टिफ़िकेट को सही KB तक छोटा करें, आधार मास्क करें, JPG से PDF बनाएँ।",
    hubH1: "सरकारी परीक्षा व पहचान-पत्र PDF टूल",
    hubIntro:
      "नीचे हर पेज KissThePDF का एक मौजूदा टूल किसी एक आधिकारिक अपलोड नियम के हिसाब से पहले से सेट करके खोलता है, उस नियम को पोर्टल या अधिसूचना से शब्दशः दिखाता है, और बताता है कि उसकी आख़िरी जाँच कब हुई। फ़ाइलें आपके ब्राउज़र में ही प्रोसेस होती हैं, अपलोड नहीं होतीं।",
    hubEmpty: "अभी कोई पेज नहीं है।",
    hubVerified: "जाँच {date}",
  },
} as const;

export function formatVerified(iso: string, locale: UseCaseLocale): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
