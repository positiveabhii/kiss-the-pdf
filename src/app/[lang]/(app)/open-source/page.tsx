import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { LegalSection } from "@/components/legal/legal-parts";
import { AnswerFaq, AnswerHeader, AnswerJsonLd, Rich, RichBullets, Steps, type Faq } from "@/components/legal/answer-page";
import { CONTRIBUTORS, REPO_LINKS } from "@/components/home/repo-snapshot";
import { tools } from "@/config/tools";
import { categoryHref } from "@/config/categories";
import { categoryHeading } from "@/config/category-copy";
import { PAGE_SEO, answerPage } from "@/config/seo/pages";
import { pageMetadata } from "@/lib/seo";
import { translatedLocales } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { sourceCodeJsonLd } from "@/lib/schema";
import { CATEGORY_COUNT, PDF_SIZE_LIMIT, PDF_TOOL_COUNT, TOOL_COUNT_LABEL } from "@/lib/site-facts";
import type { ToolCategory } from "@/types";

const PATH = "/open-source";
const SEO = PAGE_SEO["open-source"];
const { reviewed: UPDATED } = answerPage(PATH);

const H1 = msg("Open-source PDF and file tools that run in your browser");

/** The description in PAGE_SEO has the live count filled in; this is its translatable form. */
const DESCRIPTION = msg("KissThePDF is open source under MIT: {count} browser tools. Read the code on GitHub, run your own copy with Node.js, or contribute a fix.");

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getT(locale);
  return pageMetadata({
    ...SEO,
    title: t(SEO.title),
    description: t(DESCRIPTION, { count: TOOL_COUNT_LABEL }),
    path: PATH,
    locale,
    languages: await translatedLocales([SEO.title, DESCRIPTION, H1]),
  });
}

const answerText = (t: Translate) =>
  t(
    "KissThePDF is a free, open-source (MIT) collection of {count} tools, including {pdf} PDF tools, that run in your web browser. Files are processed on your device by open-source libraries such as pdf-lib and qpdf compiled to WebAssembly, so nothing is uploaded and no account is needed. The full source code is [on GitHub]({repo}): read how each tool handles your file, run your own copy, or contribute.",
    { count: TOOL_COUNT_LABEL, pdf: PDF_TOOL_COUNT, repo: REPO_LINKS.repo },
  );

const count = (category: ToolCategory) => tools.filter((tool) => tool.category === category).length;

const headings = [
  { id: "whats-included", text: msg("What's included"), level: 2 },
  { id: "how-it-works", text: msg("Open-source libraries that do the work"), level: 2 },
  { id: "run-locally", text: msg("Run KissThePDF on your computer"), level: 2 },
  { id: "self-host", text: msg("Self-host your own copy"), level: 2 },
  { id: "without-a-server", text: msg("Use it without a server"), level: 2 },
  { id: "licence", text: msg("The MIT licence"), level: 2 },
  { id: "everyday-alternative", text: msg("An open-source alternative for everyday PDF work"), level: 2 },
  { id: "contribute", text: msg("Contribute"), level: 2 },
  { id: "faq", text: msg("Frequently asked questions"), level: 2 },
];

const localSteps = (t: Translate) => [
  { name: msg("Install Node.js"), text: msg("Node.js 20.9 or newer, the minimum for Next.js 16 (the project's CI uses Node 22), with npm.") },
  { name: msg("Get the code"), text: t("Run `git clone {repo}.git`, then `cd kiss-the-pdf`.", { repo: REPO_LINKS.repo }) },
  { name: msg("Install dependencies"), text: msg("Run `npm install`.") },
  { name: msg("Start the development server"), text: msg("Run `npm run dev` and open http://localhost:3000. There is no database, no API key and no environment variable to set up.") },
];

const HOST_STEPS = [
  { name: msg("Build"), text: msg("Run `npm run build`. It copies the WebAssembly engines into public/vendor, checks the exam-page data, builds every page into the .next folder, then checks the SEO of the built pages.") },
  { name: msg("Start the server"), text: msg("Run `npm run start`. It serves the site on port 3000; use `npm run start -- -p 8080` for another port, and put it behind your usual reverse proxy for HTTPS.") },
  {
    name: msg("Set your own address (optional)"),
    text: msg("Set `NEXT_PUBLIC_SITE_URL=https://your-domain` before building, so canonical links, the sitemap and structured data point at your copy. The post-build SEO check expects the public site's address, so build with `SEO_CHECK=warn npm run build` to report its findings without failing."),
  },
];

const faqsFor = (t: Translate): Faq[] => [
  {
    question: msg("Is KissThePDF really open source?"),
    answer: t(
      "Yes. The whole site, every tool included, is published on GitHub under the MIT licence. The [licence file]({licence}) is in the repository, and the code that runs in your browser is the code in that repository.",
      { licence: REPO_LINKS.licence },
    ),
  },
  {
    question: msg("Can I self-host KissThePDF?"),
    answer:
      msg("Yes. Run `npm run build` and `npm run start` on any machine or host with Node.js 20.9 or newer. It is not a plain static export: the Next.js server applies the security headers and redirects, and serves one small API route. It needs no database or other services."),
  },
  {
    question: msg("Can I use the code in a commercial project?"),
    answer:
      msg("Yes. The MIT licence lets you use, copy, modify, merge, publish, distribute, sublicense and sell copies, as long as you keep the copyright and licence notice. The software comes without warranty."),
  },
  {
    question: msg("Are there free, open-source developer tools for JSON, CSV and PDF in one place?"),
    answer: t(
      "Yes. Besides the PDF tools, KissThePDF has [{dev} developer tools](/tools/developer) such as a [JSON formatter](/json-formatter), [regex tester](/regex-tester) and [JWT decoder](/jwt-decoder), and [{data} CSV and JSON tools](/tools/data) such as a [CSV viewer](/csv-viewer) and [CSV to JSON](/csv-to-json). All are MIT-licensed and run client-side in your browser.",
      { dev: count("Developer"), data: count("Data") },
    ),
  },
  {
    question: msg("Does the open-source code send my files anywhere?"),
    answer:
      msg("No. Tools read files into the browser's memory and save the result to your device. The optional AI actions send only the text an action needs to the provider you choose, with your own key, and P2P File Transfer sends a file to the device you pick. You can [check this yourself](/check-if-pdf-tool-uploads-files)."),
  },
];

export default async function OpenSourcePage() {
  const t = await getT();
  const ANSWER = answerText(t);
  const FAQS = faqsFor(t);
  const LOCAL_STEPS = localSteps(t);
  const included: { category: ToolCategory; text: string }[] = [
    { category: "Images", text: msg("compress, resize, convert, crop and edit photos, collages and passport photos") },
    { category: "Video", text: msg("a timeline video editor, trimming, merging, compressing, cropping and captions") },
    { category: "Developer", text: msg("formatters, encoders, regex, JWT, hashes, cURL conversion") },
    { category: "Data", text: msg("CSV and JSON viewers, cleaners, charts and converters") },
    { category: "Business", text: msg("invoices, GST invoices, quotations, receipts and calculators") },
    { category: "Design", text: msg("colours, gradients, CSS generators, SVG and favicons") },
    { category: "Utilities", text: msg("calculators, unit converters, QR codes and timers") },
    { category: "Fonts", text: msg("open-licensed fonts and free alternatives to paid typefaces") },
  ];

  return (
    <div className="flex gap-10">
      <AnswerJsonLd
        path={PATH}
        crumb={msg("Open source")}
        headline={H1}
        description={t(DESCRIPTION, { count: TOOL_COUNT_LABEL })}
        updated={UPDATED}
        faqs={FAQS}
        extra={[{ ...sourceCodeJsonLd(), codeSampleType: "full solution", url: REPO_LINKS.repo }]}
      />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb={msg("Open source")} h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="whats-included" title={msg("What's included")}>
          <Rich
            text={t(
              "{count} tools in {categories} categories, all in one repository and all free. [{pdf} PDF tools](/tools) merge, split, compress, edit, sign, convert, protect, redact and OCR PDFs. The rest:",
              { count: TOOL_COUNT_LABEL, categories: CATEGORY_COUNT, pdf: PDF_TOOL_COUNT },
            )}
          />
          <RichBullets
            items={included.map(({ category, text }) =>
              t("[{name}]({href}) ({count} tools): {text}.", { name: t(categoryHeading(category)), href: categoryHref(category), count: count(category), text: t(text) }),
            )}
          />
        </LegalSection>

        <LegalSection id="how-it-works" title={msg("Open-source libraries that do the work")}>
          <Rich text={msg("Every tool runs inside your browser tab. The heavy lifting is done by well-known open-source projects, loaded from this site:")} />
          <RichBullets
            items={[
              msg("[pdf-lib](https://github.com/Hopding/pdf-lib) creates and edits PDF files;"),
              msg("[pdf.js](https://github.com/mozilla/pdf.js) renders pages and extracts text;"),
              msg("[qpdf](https://github.com/qpdf/qpdf), compiled to WebAssembly, handles passwords, AES-256 encryption and permissions;"),
              msg("[Tesseract.js](https://github.com/naptha/tesseract.js) recognises text in scanned pages (OCR);"),
              msg("[Mediabunny](https://github.com/Vanilagy/mediabunny) (MPL-2.0) reads and writes MP4, WebM, MOV and MKV files with the browser's WebCodecs video encoders;"),
              msg("[gifenc](https://github.com/mattdesl/gifenc) encodes animated GIFs, and [ImageTracer](https://github.com/jankovicsandras/imagetracerjs) traces images into SVG;"),
              msg("[Papa Parse](https://github.com/mholt/PapaParse) reads CSV files, and the browser's built-in Web Crypto API generates keys and encrypts files."),
            ]}
          />
          <Rich
            text={t("The site itself is built with Next.js, React, TypeScript and Tailwind CSS. A map of the code is in the [README]({repo}#project-structure) and ARCHITECTURE.md.", {
              repo: REPO_LINKS.repo,
            })}
          />
        </LegalSection>

        <LegalSection id="run-locally" title={msg("Run KissThePDF on your computer")}>
          <Steps steps={LOCAL_STEPS} />
        </LegalSection>

        <LegalSection id="self-host" title={msg("Self-host your own copy")}>
          <Rich text={msg("KissThePDF is a Next.js app served by a small Node.js server; it is not a folder of static files. The server adds the Content Security Policy and other security headers, applies the redirects and answers one API route, but it never receives your files: all processing still happens in each visitor's browser.")} />
          <Steps steps={HOST_STEPS} />
          <Rich text={msg("Anything that runs Node.js works: a virtual server, a container platform, or your own machine on a local network. The repository has no Dockerfile; a standard Node.js image that runs the same two commands is enough. Offline mode (the service worker) is switched on only in production builds, so test it with `npm run build` and `npm run start`, not `npm run dev`.")} />
        </LegalSection>

        <LegalSection id="without-a-server" title={msg("Use it without a server")}>
          <Rich text={msg("You don't need your own server to keep files private: the public site already processes everything in your browser. Open [All tools](/tools) and choose “Make all tools available offline”, and the tools keep working with no connection at all. The steps are in [Offline PDF tools](/offline-pdf-tools).")} />
        </LegalSection>

        <LegalSection id="licence" title={msg("The MIT licence")}>
          <Rich
            text={t(
              "KissThePDF is released under the [MIT licence]({licence}). You may use, copy, modify, merge, publish, distribute, sublicense and sell copies of the software, for any purpose, provided the copyright notice and the licence text are kept with it. The software is provided as is, without warranty.",
              { licence: REPO_LINKS.licence },
            )}
          />
          <Rich text={msg("Fonts in the font library keep their own open licences (mostly the SIL Open Font License, a few Apache 2.0), shown on each font's page.")} />
        </LegalSection>

        <LegalSection id="everyday-alternative" title={msg("An open-source alternative for everyday PDF work")}>
          <Rich text={msg("For the jobs most people need, such as merging, splitting, compressing, filling and signing forms, redacting, adding passwords and converting to and from images, KissThePDF is a free, open-source option that runs in any modern browser. Be clear about what it doesn't do:")} />
          <RichBullets
            items={[
              msg("it doesn't rewrite existing paragraphs in place: [Edit PDF](/edit-pdf) adds text, images and shapes, and whiteout covers old text;"),
              msg("signatures are visible signatures, not certificate-based digital signatures;"),
              msg("forms that exist only as XFA can't be filled;"),
              t("most PDF tools open files up to {limit} each, a guard against running out of browser memory rather than a server limit.", { limit: PDF_SIZE_LIMIT }),
            ]}
          />
        </LegalSection>

        <LegalSection id="contribute" title={msg("Contribute")}>
          <Rich
            text={t("{count} people have contributed so far, and new contributors are welcome, whether you fix a typo, make a tool faster or build a new one.", {
              count: CONTRIBUTORS.length,
            })}
          />
          <RichBullets
            items={[
              t("Read the [contributing guide]({url}): setup, the privacy rules every change keeps, and how to add a tool or a prompt.", { url: REPO_LINKS.contributing }),
              t("Pick a [good first issue]({good}) or browse the [open issues]({open}).", { good: REPO_LINKS.goodFirstIssues, open: REPO_LINKS.openIssues }),
              t("[Propose a new tool]({propose}) or [suggest an idea]({idea}).", { propose: REPO_LINKS.proposeTool, idea: REPO_LINKS.suggestIdea }),
              msg("Before opening a pull request, run `npx tsc --noEmit`, `npm run lint`, `npm test` and `npm run build`, the same checks CI runs."),
            ]}
          />
          <Rich text={msg("Three rules every change keeps: files never leave the browser (AI actions are the one opt-in exception), no accounts, paywalls or watermarks, and never fake a result.")} />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
