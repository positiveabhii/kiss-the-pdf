import type { Metadata } from "next";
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
import { sourceCodeJsonLd } from "@/lib/schema";
import { CATEGORY_COUNT, PDF_SIZE_LIMIT, PDF_TOOL_COUNT, TOOL_COUNT_LABEL } from "@/lib/site-facts";
import type { ToolCategory } from "@/types";

const PATH = "/open-source";
const SEO = PAGE_SEO["open-source"];
const { reviewed: UPDATED } = answerPage(PATH);

export const metadata: Metadata = pageMetadata({ ...SEO, path: PATH });

const H1 = "Open-source PDF and file tools that run in your browser";

const ANSWER = `KissThePDF is a free, open-source (MIT) collection of ${TOOL_COUNT_LABEL} tools, including ${PDF_TOOL_COUNT} PDF tools, that run in your web browser. Files are processed on your device by open-source libraries such as pdf-lib and qpdf compiled to WebAssembly, so nothing is uploaded and no account is needed. The full source code is [on GitHub](${REPO_LINKS.repo}): read how each tool handles your file, run your own copy, or contribute.`;

const count = (category: ToolCategory) => tools.filter((t) => t.category === category).length;

const headings = [
  { id: "whats-included", text: "What's included", level: 2 },
  { id: "how-it-works", text: "Open-source libraries that do the work", level: 2 },
  { id: "run-locally", text: "Run KissThePDF on your computer", level: 2 },
  { id: "self-host", text: "Self-host your own copy", level: 2 },
  { id: "without-a-server", text: "Use it without a server", level: 2 },
  { id: "licence", text: "The MIT licence", level: 2 },
  { id: "everyday-alternative", text: "An open-source alternative for everyday PDF work", level: 2 },
  { id: "contribute", text: "Contribute", level: 2 },
  { id: "faq", text: "Frequently asked questions", level: 2 },
];

const LOCAL_STEPS = [
  { name: "Install Node.js", text: "Node.js 20.9 or newer, the minimum for Next.js 16 (the project's CI uses Node 22), with npm." },
  { name: "Get the code", text: `Run \`git clone ${REPO_LINKS.repo}.git\`, then \`cd kiss-the-pdf\`.` },
  { name: "Install dependencies", text: "Run `npm install`." },
  { name: "Start the development server", text: "Run `npm run dev` and open http://localhost:3000. There is no database, no API key and no environment variable to set up." },
];

const HOST_STEPS = [
  { name: "Build", text: "Run `npm run build`. It copies the WebAssembly engines into public/vendor, checks the exam-page data, builds every page into the .next folder, then checks the SEO of the built pages." },
  { name: "Start the server", text: "Run `npm run start`. It serves the site on port 3000; use `npm run start -- -p 8080` for another port, and put it behind your usual reverse proxy for HTTPS." },
  {
    name: "Set your own address (optional)",
    text: "Set `NEXT_PUBLIC_SITE_URL=https://your-domain` before building, so canonical links, the sitemap and structured data point at your copy. The post-build SEO check expects the public site's address, so build with `SEO_CHECK=warn npm run build` to report its findings without failing.",
  },
];

const FAQS: Faq[] = [
  {
    question: "Is KissThePDF really open source?",
    answer: `Yes. The whole site, every tool included, is published on GitHub under the MIT licence. The [licence file](${REPO_LINKS.licence}) is in the repository, and the code that runs in your browser is the code in that repository.`,
  },
  {
    question: "Can I self-host KissThePDF?",
    answer:
      "Yes. Run `npm run build` and `npm run start` on any machine or host with Node.js 20.9 or newer. It is not a plain static export: the Next.js server applies the security headers and redirects, and serves one small API route. It needs no database or other services.",
  },
  {
    question: "Can I use the code in a commercial project?",
    answer:
      "Yes. The MIT licence lets you use, copy, modify, merge, publish, distribute, sublicense and sell copies, as long as you keep the copyright and licence notice. The software comes without warranty.",
  },
  {
    question: "Are there free, open-source developer tools for JSON, CSV and PDF in one place?",
    answer: `Yes. Besides the PDF tools, KissThePDF has [${count("Developer")} developer tools](/tools/developer) such as a [JSON formatter](/json-formatter), [regex tester](/regex-tester) and [JWT decoder](/jwt-decoder), and [${count("Data")} CSV and JSON tools](/tools/data) such as a [CSV viewer](/csv-viewer) and [CSV to JSON](/csv-to-json). All are MIT-licensed and run client-side in your browser.`,
  },
  {
    question: "Does the open-source code send my files anywhere?",
    answer:
      "No. Tools read files into the browser's memory and save the result to your device. The optional AI actions send only the text an action needs to the provider you choose, with your own key, and P2P File Transfer sends a file to the device you pick. You can [check this yourself](/check-if-pdf-tool-uploads-files).",
  },
];

export default function OpenSourcePage() {
  const included: { category: ToolCategory; text: string }[] = [
    { category: "Images", text: "compress, resize, convert, crop and edit photos, collages and passport photos" },
    { category: "Video", text: "a timeline video editor, trimming, merging, compressing, cropping and captions" },
    { category: "Developer", text: "formatters, encoders, regex, JWT, hashes, cURL conversion" },
    { category: "Data", text: "CSV and JSON viewers, cleaners, charts and converters" },
    { category: "Business", text: "invoices, GST invoices, quotations, receipts and calculators" },
    { category: "Design", text: "colours, gradients, CSS generators, SVG and favicons" },
    { category: "Utilities", text: "calculators, unit converters, QR codes and timers" },
    { category: "Fonts", text: "open-licensed fonts and free alternatives to paid typefaces" },
  ];

  return (
    <div className="flex gap-10">
      <AnswerJsonLd
        path={PATH}
        crumb="Open source"
        headline={H1}
        description={SEO.description}
        updated={UPDATED}
        faqs={FAQS}
        extra={[{ ...sourceCodeJsonLd(), codeSampleType: "full solution", url: REPO_LINKS.repo }]}
      />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb="Open source" h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="whats-included" title="What's included">
          <Rich
            text={`${TOOL_COUNT_LABEL} tools in ${CATEGORY_COUNT} categories, all in one repository and all free. [${PDF_TOOL_COUNT} PDF tools](/tools) merge, split, compress, edit, sign, convert, protect, redact and OCR PDFs. The rest:`}
          />
          <RichBullets items={included.map(({ category, text }) => `[${categoryHeading(category)}](${categoryHref(category)}) (${count(category)} tools): ${text}.`)} />
        </LegalSection>

        <LegalSection id="how-it-works" title="Open-source libraries that do the work">
          <Rich text="Every tool runs inside your browser tab. The heavy lifting is done by well-known open-source projects, loaded from this site:" />
          <RichBullets
            items={[
              "[pdf-lib](https://github.com/Hopding/pdf-lib) creates and edits PDF files;",
              "[pdf.js](https://github.com/mozilla/pdf.js) renders pages and extracts text;",
              "[qpdf](https://github.com/qpdf/qpdf), compiled to WebAssembly, handles passwords, AES-256 encryption and permissions;",
              "[Tesseract.js](https://github.com/naptha/tesseract.js) recognises text in scanned pages (OCR);",
              "[Mediabunny](https://github.com/Vanilagy/mediabunny) (MPL-2.0) reads and writes MP4, WebM, MOV and MKV files with the browser's WebCodecs video encoders;",
              "[gifenc](https://github.com/mattdesl/gifenc) encodes animated GIFs, and [ImageTracer](https://github.com/jankovicsandras/imagetracerjs) traces images into SVG;",
              "[Papa Parse](https://github.com/mholt/PapaParse) reads CSV files, and the browser's built-in Web Crypto API generates keys and encrypts files.",
            ]}
          />
          <Rich text={`The site itself is built with Next.js, React, TypeScript and Tailwind CSS. A map of the code is in the [README](${REPO_LINKS.repo}#project-structure) and ARCHITECTURE.md.`} />
        </LegalSection>

        <LegalSection id="run-locally" title="Run KissThePDF on your computer">
          <Steps steps={LOCAL_STEPS} />
        </LegalSection>

        <LegalSection id="self-host" title="Self-host your own copy">
          <Rich text="KissThePDF is a Next.js app served by a small Node.js server; it is not a folder of static files. The server adds the Content Security Policy and other security headers, applies the redirects and answers one API route, but it never receives your files: all processing still happens in each visitor's browser." />
          <Steps steps={HOST_STEPS} />
          <Rich text="Anything that runs Node.js works: a virtual server, a container platform, or your own machine on a local network. The repository has no Dockerfile; a standard Node.js image that runs the same two commands is enough. Offline mode (the service worker) is switched on only in production builds, so test it with `npm run build` and `npm run start`, not `npm run dev`." />
        </LegalSection>

        <LegalSection id="without-a-server" title="Use it without a server">
          <Rich text="You don't need your own server to keep files private: the public site already processes everything in your browser. Open [All tools](/tools) and choose “Make all tools available offline”, and the tools keep working with no connection at all. The steps are in [Offline PDF tools](/offline-pdf-tools)." />
        </LegalSection>

        <LegalSection id="licence" title="The MIT licence">
          <Rich
            text={`KissThePDF is released under the [MIT licence](${REPO_LINKS.licence}). You may use, copy, modify, merge, publish, distribute, sublicense and sell copies of the software, for any purpose, provided the copyright notice and the licence text are kept with it. The software is provided as is, without warranty.`}
          />
          <Rich text="Fonts in the font library keep their own open licences (mostly the SIL Open Font License, a few Apache 2.0), shown on each font's page." />
        </LegalSection>

        <LegalSection id="everyday-alternative" title="An open-source alternative for everyday PDF work">
          <Rich text="For the jobs most people need, such as merging, splitting, compressing, filling and signing forms, redacting, adding passwords and converting to and from images, KissThePDF is a free, open-source option that runs in any modern browser. Be clear about what it doesn't do:" />
          <RichBullets
            items={[
              "it doesn't rewrite existing paragraphs in place: [Edit PDF](/edit-pdf) adds text, images and shapes, and whiteout covers old text;",
              "signatures are visible signatures, not certificate-based digital signatures;",
              "forms that exist only as XFA can't be filled;",
              `most PDF tools open files up to ${PDF_SIZE_LIMIT} each, a guard against running out of browser memory rather than a server limit.`,
            ]}
          />
        </LegalSection>

        <LegalSection id="contribute" title="Contribute">
          <Rich
            text={`${CONTRIBUTORS.length} people have contributed so far, and new contributors are welcome, whether you fix a typo, make a tool faster or build a new one.`}
          />
          <RichBullets
            items={[
              `Read the [contributing guide](${REPO_LINKS.contributing}): setup, the privacy rules every change keeps, and how to add a tool or a prompt.`,
              `Pick a [good first issue](${REPO_LINKS.goodFirstIssues}) or browse the [open issues](${REPO_LINKS.openIssues}).`,
              `[Propose a new tool](${REPO_LINKS.proposeTool}) or [suggest an idea](${REPO_LINKS.suggestIdea}).`,
              "Before opening a pull request, run `npx tsc --noEmit`, `npm run lint`, `npm test` and `npm run build`, the same checks CI runs.",
            ]}
          />
          <Rich text="Three rules every change keeps: files never leave the browser (AI actions are the one opt-in exception), no accounts, paywalls or watermarks, and never fake a result." />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
