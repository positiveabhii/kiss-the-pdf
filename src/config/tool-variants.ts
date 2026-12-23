import type { ToolDefinition } from "@/types";
import { designVariants } from "./toolsets/design.variants";
import { developerVariants } from "./toolsets/developer.variants";
import { developerWebVariants } from "./toolsets/developer-web.variants";
import { dataVariants } from "./toolsets/data.variants";
import { businessVariants } from "./toolsets/business.variants";
import { utilitiesVariants } from "./toolsets/utilities.variants";
import { utilitiesEverydayVariants } from "./toolsets/utilities-everyday.variants";
import { securityVariants } from "./toolsets/security.variants";
import { fontsVariants } from "./toolsets/fonts.variants";
import { textVariants } from "./toolsets/text.variants";
import { socialVariants } from "./toolsets/social.variants";
import { resumeVariants } from "./toolsets/resume.variants";
import { imagesVariants } from "./toolsets/images.variants";
import { audioVariants } from "./toolsets/audio.variants";


/**
 * Preset landing pages for a base tool, e.g. /compress-pdf-to-100kb opens the
 * compressor with "Target size: 100 KB" already chosen. Each one targets a
 * distinct high-volume search and renders through the normal tool page.
 */
export type ToolVariant = {
  slug: string;
  baseToolId: string;
  /** Short label used in links between sibling variants, e.g. "100 KB". */
  label: string;
  /** Props passed to the base tool's component. Must be serialisable. */
  toolProps: Record<string, string | number | boolean>;
  /** Overrides applied on top of the base tool's definition. */
  definition: Pick<ToolDefinition, "name" | "description" | "seoTitle" | "seoDescription" | "seoH1" | "introParagraph" | "howTo" | "faqs" | "keywords"> & Partial<Pick<ToolDefinition, "notice">>;
};

type SizeSpec = {
  kb: number;
  label: string;
  /** The page's meta description (110–140 characters), specific to this size. */
  metaDescription: string;
  /** Who needs this size and why. */
  useCase: string;
  /** What is realistically achievable at this size with this engine. */
  realistic: string;
  faqs: { question: string; answer: string }[];
};

const SIZES: SizeSpec[] = [
  {
    kb: 20,
    label: "20 KB",
    metaDescription: "Compress a PDF to under 20 KB for a one-page declaration or signature sheet. Text stays sharp, there is no watermark and no upload.",
    useCase:
      "A 20 KB limit usually shows up on older upload forms that were built for a single small attachment, such as a one-page declaration or a signature sheet.",
    realistic:
      "20 KB is very small. It is realistic for a one-page document that is mostly text, but a scanned page usually stays above 20 KB even at the lowest quality this tool allows. If you are compressing a scan, crop it to just the part you need with Crop PDF first, or keep only the single page you need with Extract Pages.",
    faqs: [
      {
        question: "Why can't my scanned page reach 20 KB?",
        answer:
          "A scan is a full-page photo. Even at about 96 dpi and low JPEG quality, a detailed page usually needs more than 20 KB. Crop the page to the area you need, or keep only one page, then try again.",
      },
      {
        question: "Will a 20 KB PDF still be readable?",
        answer:
          "Text-based PDFs stay sharp because text is not an image. Scanned pages at this size will look soft, so check the result before you submit it.",
      },
    ],
  },
  {
    kb: 50,
    label: "50 KB",
    metaDescription: "Compress a PDF to under 50 KB for an ID proof, certificate or one-page letter on an application form. Free, no upload, no watermark.",
    useCase:
      "A 50 KB cap is common for single supporting documents on application forms: a photo ID, a caste or income certificate, a mark sheet, or a signed one-page letter.",
    realistic:
      "One scanned page usually fits under 50 KB at reduced quality. Two or more scanned pages usually will not, so upload multi-page documents as separate files if the form allows it.",
    faqs: [
      {
        question: "Can I get a two-page scan under 50 KB?",
        answer:
          "Sometimes, if the pages are simple black text on white. Detailed or coloured scans are larger, so two of them often stay over 50 KB even at the lowest quality this tool uses.",
      },
      {
        question: "My certificate is a photo, not a PDF. What should I do?",
        answer: "Turn it into a PDF with [JPG to PDF](/jpg-to-pdf) first, then compress the result here.",
      },
    ],
  },
  {
    kb: 100,
    label: "100 KB",
    metaDescription: "Compress a PDF to under 100 KB, the usual limit on exam, job and scholarship portals. Free, with no sign-up and no upload.",
    useCase:
      "100 KB is the most common limit on government job, exam and scholarship portals for documents such as certificates, ID proofs and mark sheets, and on many university admission forms.",
    realistic:
      "A one- or two-page scanned document usually fits under 100 KB while staying readable. Longer scans may not, so upload only the pages the portal asks for (use Extract Pages) and compress those.",
    faqs: [
      {
        question: "How do I compress a PDF to exactly 100 KB?",
        answer:
          "You don't need exactly 100 KB, only under it. The tool steps image quality down until the file fits under 100 KB, and stops as soon as it does, so it keeps as much quality as possible.",
      },
      {
        question: "Will the text still be readable at 100 KB?",
        answer:
          "Typed text in a digital PDF is untouched and stays sharp. Scanned pages are re-encoded at lower quality, which is usually still readable for one or two pages.",
      },
    ],
  },
  {
    kb: 200,
    label: "200 KB",
    metaDescription: "Compress a PDF to under 200 KB for multi-page certificates, receipts and signed forms. Free and private: it runs in your browser.",
    useCase:
      "200 KB is a frequent limit for application documents that run to a few pages, such as an experience certificate, a fee receipt with attachments, or a short signed form.",
    realistic:
      "Two to four scanned pages usually fit under 200 KB at good readable quality. Text-based PDFs of that length are usually already smaller than this.",
    faqs: [
      {
        question: "How many scanned pages fit in 200 KB?",
        answer:
          "Usually two to four, depending on how detailed the pages are. Plain black-and-white text pages compress better than colour photos or stamps.",
      },
      {
        question: "My file is 2 MB. Can it really get under 200 KB?",
        answer:
          "If the size comes from scanned or photographed pages, often yes. If the PDF is mostly text and vector graphics, it is already compact and this tool won't shrink it much.",
      },
    ],
  },
  {
    kb: 300,
    label: "300 KB",
    metaDescription: "Compress a PDF to under 300 KB for a resume with a photo or a short portfolio. Text stays sharp; free, no sign-up, nothing uploaded.",
    useCase:
      "A 300 KB limit is common for resumes and CVs with a photo, short portfolios, and multi-page application forms.",
    realistic:
      "A few pages of scans, or a resume with an embedded photo, usually fit under 300 KB with little visible loss.",
    faqs: [
      {
        question: "My resume is a Word file. How do I get it under 300 KB?",
        answer:
          "Export it to PDF from Word (File › Save As › PDF). A text resume is usually well under 300 KB already. If it isn't, the photo is the cause, and compressing here re-encodes it.",
      },
      {
        question: "Will compressing change my resume's fonts or layout?",
        answer: "No. Only embedded JPEG photos are re-encoded. Text, fonts and layout stay exactly as they are.",
      },
    ],
  },
  {
    kb: 500,
    label: "500 KB",
    metaDescription: "Compress a PDF to under 500 KB for assignments with scanned pages and multi-page applications. Free, no watermark, never uploaded.",
    useCase:
      "500 KB suits multi-page applications, assignments with scanned handwritten pages, and documents you need to upload to forms with a half-megabyte cap.",
    realistic:
      "Five to ten scanned pages usually fit under 500 KB at readable quality. Photo-heavy documents may need a higher target.",
    faqs: [
      {
        question: "Can I compress handwritten assignment scans to 500 KB?",
        answer:
          "Usually yes for five to ten pages. Scan in black and white or greyscale if you can, because colour scans of handwriting are much larger.",
      },
      {
        question: "What if the result is still over 500 KB?",
        answer:
          "Split the document with [Split PDF](/split-pdf) and upload it in parts, or remove pages you don't need with [Delete Pages](/delete-pdf-pages).",
      },
    ],
  },
  {
    kb: 1024,
    label: "1 MB",
    metaDescription: "Compress a PDF to under 1 MB for email, messaging apps and visa or bank uploads. Free, no sign-up, and the file stays in your browser.",
    useCase:
      "1 MB is a comfortable size for emailing, for messaging apps, and for upload forms with a 1 MB cap, such as visa, insurance and bank document uploads.",
    realistic:
      "Reports with photos, and scans of ten to twenty pages, usually fit under 1 MB with little visible difference.",
    faqs: [
      {
        question: "Is 1 MB small enough for email?",
        answer:
          "Yes. Most email services accept attachments of 20–25 MB, so 1 MB sends quickly and won't fill the recipient's inbox.",
      },
      {
        question: "Why is my 10 MB PDF only a little smaller?",
        answer:
          "This tool shrinks embedded JPEG photos. If the size comes from fonts, vector drawings or PNG images, it can't reduce it much. You can convert pages to images with [PDF to JPG](/pdf-to-jpg) and rebuild with [JPG to PDF](/jpg-to-pdf), but the text will no longer be selectable.",
      },
    ],
  },
  {
    kb: 2048,
    label: "2 MB",
    metaDescription: "Compress a PDF to under 2 MB free with high quality for application, e-filing and course portals. No upload, no watermark.",
    useCase:
      "2 MB is a common cap for online application portals, court and tax e-filing systems, and learning platforms that accept long scanned documents.",
    realistic:
      "Long scanned documents, often twenty pages or more, usually fit under 2 MB at good quality.",
    faqs: [
      {
        question: "How do I get a 50-page scanned PDF under 2 MB?",
        answer:
          "Start with this target. If it can't reach 2 MB, split the document with [Split PDF](/split-pdf) into two parts and compress each one.",
      },
      {
        question: "Does compressing to 2 MB affect print quality?",
        answer:
          "Photos are re-encoded at about 150 dpi first and lower only if needed. That is fine on screen and acceptable for office printing, but keep the original for professional print.",
      },
    ],
  },
];

const compressVariant = (s: SizeSpec): ToolVariant => {
  const slugSize = s.kb >= 1024 ? `${s.kb / 1024}mb` : `${s.kb}kb`;
  const short = s.label.replace(" ", "");
  return {
    slug: `compress-pdf-to-${slugSize}`,
    baseToolId: "compress-pdf",
    label: s.label,
    toolProps: { initialMode: "target-size", initialTargetKb: s.kb },
    definition: {
      name: `Compress PDF to ${s.label}`,
      description: `Reduce a PDF to under ${s.label} in your browser.`,
      seoTitle: `Compress PDF to ${short} Free – Keep High Quality`,
      seoDescription: s.metaDescription,
      seoH1: `Compress PDF to ${s.label} Without Losing Quality`,
      keywords: [
        `compress pdf to ${short.toLowerCase()}`,
        `reduce pdf size to ${short.toLowerCase()}`,
        `pdf to ${short.toLowerCase()}`,
        `compress pdf under ${short.toLowerCase()}`,
        `resize pdf to ${short.toLowerCase()}`,
        `pdf size reducer ${short.toLowerCase()}`,
      ],
      introParagraph: `${s.useCase} ${s.realistic} The tool above is already set to a ${s.label} target: it re-encodes the photos and scanned pages inside your PDF at lower quality, one step at a time, and stops as soon as the file is under ${s.label}. Text, fonts and vector graphics are not re-encoded, so typed text stays sharp. If ${s.label} can't be reached without making the pages unreadable, you get the smallest version it could make and a message saying so. PDFs up to 40 MB can be opened, and a file already under ${s.label} is not compressed.`,
      howTo: {
        name: `How to compress a PDF to ${s.label}`,
        description: `Reduce a PDF to under ${s.label} in three steps.`,
        steps: [
          { name: "Add your PDF", text: "Drop the file onto the tool above or click Select a PDF file. It is read in your browser and not uploaded." },
          { name: `Check the ${s.label} target`, text: `Target size is already selected and set to ${s.kb} KB. Change the number if your form allows a different size.` },
          { name: "Compress and download", text: `Click Compress PDF. The result shows the new size and whether it is under ${s.label}. Download it.` },
        ],
      },
      faqs: [
        ...s.faqs,
        {
          question: `Is resizing a PDF to ${s.label} the same as compressing it?`,
          answer: `Yes. When a form asks you to "resize" a PDF to ${s.label}, it means the file size, which is what this page reduces. To change the page dimensions instead, such as A4 to Letter, use [Resize PDF](/resize-pdf).`,
        },
        {
          question: "Is my document uploaded anywhere?",
          answer: "No. Compression runs entirely in your browser, so the file never leaves your device.",
        },
      ],
    },
  };
};

// Online sellers search for this by marketplace name ("crop pdf flipkart label").
const cropShippingLabel: ToolVariant = {
  slug: "crop-shipping-label-pdf",
  baseToolId: "crop-pdf",
  label: "Shipping labels",
  toolProps: {},
  definition: {
    name: "Crop Shipping Label PDF",
    description: "Crop Flipkart, Meesho and Amazon shipping labels out of the A4 label PDF.",
    seoTitle: "Crop Shipping Label PDF – Flipkart, Meesho, Amazon",
    seoDescription: "Crop Flipkart, Meesho and Amazon shipping labels from the A4 PDF in one go, ready for 4×6 thermal printers. Free, no upload, no sign-up.",
    seoH1: "Crop Flipkart, Meesho and Amazon Shipping Labels",
    keywords: ["crop pdf flipkart label", "crop meesho label", "crop shipping label pdf", "flipkart label crop", "meesho label crop online", "amazon label crop"],
    introParagraph:
      "Crop shipping label PDFs from Flipkart, Meesho, Amazon and other marketplaces so you print only the label, not the whole A4 page with the invoice. Seller panels put every order's label in the same spot on each page, so you draw the box once on the first page and it crops every page in the file, whether that is 5 orders or 500. Drag on the preview to draw the box around the label, or type the margins in mm, then click Crop PDF and download. Print the result on a 4×6 inch (100×150 mm) thermal printer with Fit to page, or on plain A4 paper. Text and barcodes are not re-rendered, so they stay sharp and scan correctly. Cropping hides the rest of the page rather than deleting it. The PDF is processed in your browser and never uploaded, which matters because labels carry customers' names, phone numbers and addresses.",
    howTo: {
      name: "How to crop shipping labels from a PDF",
      description: "Crop every label in a marketplace label PDF in four steps.",
      steps: [
        { name: "Download the label PDF", text: "In your Flipkart, Meesho or Amazon seller panel, download the labels for the orders you are shipping, then open that PDF here." },
        { name: "Draw the label area", text: "On the first page, drag a box around the label only. Leave a few millimetres around the barcode so it scans." },
        { name: "Keep All pages selected", text: "The same box is used on every page, so every order's label is cropped at once. Step through a few pages to check." },
        { name: "Crop, download and print", text: "Click Crop PDF, then Download PDF. Print on your 4×6 thermal printer with Fit to page, or on A4." },
      ],
    },
    faqs: [
      { question: "Will this work for Meesho labels with the invoice below?", answer: "Yes. Draw the box around the label and leave the invoice outside it. Only what is inside the box prints. To keep the invoice too, crop the file twice, once for labels and once for invoices." },
      { question: "My labels print small on the thermal printer. What do I do?", answer: "Choose Fit to page or Scale to fit in the print dialog and pick the 4×6 in (100×150 mm) paper size. The cropped page is resized to fill the label." },
      { question: "Does cropping damage the barcode or QR code?", answer: "No. Cropping only changes each page's visible area. Nothing is re-rendered, so barcodes and QR codes stay sharp and scan normally." },
      { question: "Is my customers' data uploaded?", answer: "No. The PDF is cropped in your browser and downloaded from there, so names, phone numbers and addresses never leave your device." },
      { question: "Can I crop labels from several PDFs at once?", answer: "Yes, if they come from the same marketplace and share a layout. Combine them first with [Merge PDF](/merge-pdf), then crop the merged file in one go." },
    ],
  },
};

export const toolVariants: ToolVariant[] = [
  ...SIZES.map(compressVariant),
  cropShippingLabel,
  ...designVariants,
  ...developerVariants,
  ...developerWebVariants,
  ...dataVariants,
  ...businessVariants,
  ...utilitiesVariants,
  ...utilitiesEverydayVariants,
  ...securityVariants,
  ...fontsVariants,
  ...textVariants,
  ...socialVariants,
  ...resumeVariants,
  ...imagesVariants,
  ...audioVariants,
];

export function getToolVariant(slug: string): ToolVariant | undefined {
  return toolVariants.find((v) => v.slug === slug);
}
