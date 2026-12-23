import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { LegalSection } from "@/components/legal/legal-parts";
import { AnswerFaq, AnswerHeader, AnswerJsonLd, Rich, RichBullets, Steps, type Faq } from "@/components/legal/answer-page";
import { McpSetup } from "@/components/mcp/mcp-setup";
import { REPO_LINKS } from "@/components/home/repo-snapshot";
import { MCP_ALLOWED_DIRS_SNIPPET, MCP_CLIENTS, MCP_COMMAND, MCP_PACKAGE, MCP_TOOLS } from "@/config/mcp";
import { siteConfig } from "@/config/site";
import { PAGE_SEO, answerPage } from "@/config/seo/pages";
import { localizedMetadata } from "@/i18n/page-meta";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const PATH = "/mcp";
const SEO = PAGE_SEO["mcp"];
const { reviewed: UPDATED } = answerPage(PATH);

const H1 = msg("KissThePDF MCP server: PDF and image tools inside your AI app");

export function generateMetadata() {
  return localizedMetadata({ ...SEO, path: PATH }, [H1]);
}

const TOOL_COUNT = MCP_TOOLS.length;
const PDF_COUNT = MCP_TOOLS.filter((t) => t.group === "PDF").length;
const SOURCE = `${REPO_LINKS.repo}/tree/main/packages/mcp`;

const answer = (t: Translate) =>
  t(
    "The KissThePDF MCP server gives Claude, ChatGPT, Gemini, Cursor, VS Code and other AI apps that support the Model Context Protocol (MCP) {count} tools that work on files on your computer: merge, split, compress, protect and convert PDFs, and compress, resize and convert images. It runs on your own machine with one command, `{command}`. Files are not uploaded, and there is no account and no API key, because your AI app does the thinking and the server only does the file work.",
    { count: TOOL_COUNT, command: MCP_COMMAND },
  );

const headingsFor = (t: Translate) => [
  { id: "what-you-can-ask", text: t("What you can ask"), level: 2 },
  { id: "set-up", text: t("Set it up in your AI app"), level: 2 },
  { id: "tools", text: t("The {count} tools", { count: TOOL_COUNT }), level: 2 },
  { id: "how-it-works", text: t("How it works and what stays private"), level: 2 },
  { id: "folders", text: t("Choose which folders it may use"), level: 2 },
  { id: "limits", text: t("What it doesn't do"), level: 2 },
  { id: "source", text: t("Source code and contributing"), level: 2 },
  { id: "faq", text: t("Frequently asked questions"), level: 2 },
];

const EXAMPLES = [
  msg("“Merge the three invoices in my Downloads folder into one PDF, oldest first.”"),
  msg("“Compress passport-photo.jpg so it is under 50 KB for the exam form.”"),
  msg("“Put the password the client gave me on contract.pdf and block printing.”"),
  msg("“Take pages 4 to 9 out of report.pdf and add page numbers to them.”"),
  msg("“Turn the tables in statement.pdf into an Excel file.”"),
  msg("“Resize every photo on my Desktop to 1600 pixels wide and convert them to WebP.”"),
];

const SETUP_STEPS = [
  { name: msg("Install Node.js"), text: msg("Node.js 20 or newer from nodejs.org. That's the only thing to install: `npx` downloads the server the first time it runs.") },
  { name: msg("Add the server to your AI app"), text: msg("Pick your app below and copy its snippet into the settings file named there.") },
  { name: msg("Restart the app and ask"), text: msg("The app lists the KissThePDF tools. Ask for what you want in plain words, with a file name or full path, and the result is saved next to the original.") },
];

const faqsFor = (t: Translate): Faq[] => [
  {
    question: t("Do I need an API key or a KissThePDF account?"),
    answer:
      t("No. The AI app you already use (Claude, ChatGPT, Gemini, Cursor and others) does the reasoning with its own model and account. The MCP server only runs file tools on your computer, so it needs no key, no account and no payment."),
  },
  {
    question: t("Are my files uploaded anywhere?"),
    answer:
      t("Not by the server. It reads files from your disk and saves results to your disk, and it never contacts a KissThePDF server. Your AI app sees what the tools report back, such as file names, page counts and extracted text when you ask for text, under that app's own privacy terms."),
  },
  {
    question: t("Which AI apps work with it?"),
    answer: t(
      "Any app that supports MCP tools. Setup snippets are on this page for {apps}. Apps that run on your computer start the server themselves; ChatGPT, which runs in the cloud, reaches it through an HTTPS tunnel you run.",
      { apps: MCP_CLIENTS.map((c) => c.name).join(", ") },
    ),
  },
  {
    question: t("Can it change or delete my files?"),
    answer:
      t("It never changes, overwrites or deletes a file. Every tool writes a new file, such as report-compressed.pdf, and adds -2, -3 and so on when that name is taken. By default it can only use files in your home folder; set `KISSTHEPDF_ALLOWED_DIRS` to limit it to the folders you choose."),
  },
  {
    question: t("Is the MCP server free and open source?"),
    answer: t("Yes. It is MIT-licensed, like the rest of KissThePDF, and the [source is on GitHub]({source}). The PDF tools run the same code as the tools on this website.", { source: SOURCE }),
  },
  {
    question: t("Why doesn't it do OCR or PDF to Word?"),
    answer:
      t("The first version covers the jobs that run fast and give the same result on every computer. OCR for scans, PDF to Word and the visual editors are on the website, in your browser: try [OCR PDF](/ocr-pdf) or [PDF to Word](/pdf-to-word)."),
  },
];

const softwareJsonLd = {
  "@type": "SoftwareApplication",
  "@id": `${siteConfig.url}${PATH}#software`,
  name: "KissThePDF MCP server",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS, Windows, Linux (Node.js 20+)",
  softwareRequirements: "Node.js 20 or newer",
  license: "https://opensource.org/licenses/MIT",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  url: `${siteConfig.url}${PATH}`,
  codeRepository: SOURCE,
  downloadUrl: `https://www.npmjs.com/package/${MCP_PACKAGE}`,
  featureList: MCP_TOOLS.map((t) => t.does),
};

export default async function McpPage() {
  const t = await getT();
  const FAQS = faqsFor(t);
  const ANSWER = answer(t);
  const headings = headingsFor(t);
  return (
    <div className="flex gap-10">
      <AnswerJsonLd path={PATH} crumb={msg("MCP server")} headline={H1} description={SEO.description} updated={UPDATED} faqs={FAQS} extra={[softwareJsonLd]} />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb={msg("MCP server")} h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="what-you-can-ask" title={msg("What you can ask")}>
          <Rich text={msg("Once the server is added, ask your AI app the way you'd ask a person. It picks the right tool, fills in the details, and tells you where the new file is:")} />
          <RichBullets items={EXAMPLES} />
        </LegalSection>

        <LegalSection id="set-up" title={msg("Set it up in your AI app")}>
          <Steps steps={SETUP_STEPS} />
          <McpSetup />
          <Rich text={msg("**Windows:** if your app can't find `npx`, use `cmd` as the command, with the arguments `/c`, `npx`, `-y` and `kissthepdf-mcp`.")} />
        </LegalSection>

        <LegalSection id="tools" title={t("The {count} tools", { count: TOOL_COUNT })}>
          <Rich text={t("{pdf} PDF tools and {images} for images. Page numbers start at 1, and ranges are written like `1-3, 5, 8-`, where `8-` means page 8 to the end.", { pdf: PDF_COUNT, images: TOOL_COUNT - PDF_COUNT })} />
          <div className="kp-card overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase tracking-wider text-ink">
                <tr>
                  <th className="px-4 py-2.5">{t("Tool")}</th>
                  <th className="px-4 py-2.5">{t("What it does")}</th>
                  <th className="px-4 py-2.5">{t("For")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {MCP_TOOLS.map((tool) => (
                  <tr key={tool.name} className="align-top">
                    <td className="px-4 py-2.5 font-mono text-[13px] font-bold text-ink">{tool.name}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{t(tool.does)}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{t(tool.group === "PDF" ? "PDF" : "Images")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LegalSection>

        <LegalSection id="how-it-works" title={msg("How it works and what stays private")}>
          <Rich text={msg("MCP is an open standard that lets an AI app call tools. When you ask for something, the app's model decides which KissThePDF tool to run and with which settings. The server, a small Node.js program on your computer, then does the work:")} />
          <RichBullets
            items={[
              msg("**Your files stay on your disk.** The server reads the files you name and saves the results next to them. It makes no network requests of its own."),
              msg("**The same engines as the website.** PDFs are handled by [pdf-lib](https://github.com/Hopding/pdf-lib), [pdf.js](https://github.com/mozilla/pdf.js) and [qpdf](https://github.com/qpdf/qpdf) compiled to WebAssembly, and images by [sharp](https://github.com/lovell/sharp)."),
              msg("**Results are checked.** A protected PDF is reopened with its password before the tool reports success, and a compressed file that wouldn't be smaller is not saved."),
              msg("**What your AI app sees.** File names, sizes and page counts, and the text of a PDF when you ask the server to read it. Passwords you type for protect or unlock go through the app like any other message."),
            ]}
          />
        </LegalSection>

        <LegalSection id="folders" title={msg("Choose which folders it may use")}>
          <Rich text={msg("By default the tools can read and write anywhere in your home folder, and nowhere else. To narrow that, add `KISSTHEPDF_ALLOWED_DIRS` to the server's settings, separating folders with `:`, or `;` on Windows. Links that point outside the allowed folders are refused too.")} />
          <pre className="overflow-x-auto rounded-xl border-2 border-ink bg-ink p-4 font-mono text-[13px] leading-relaxed text-cream">
            <code>{MCP_ALLOWED_DIRS_SNIPPET}</code>
          </pre>
        </LegalSection>

        <LegalSection id="limits" title={msg("What it doesn't do")}>
          <RichBullets
            items={[
              msg("No OCR for scanned PDFs, PDF to Word, signing or visual editing. Those are on the website: [OCR PDF](/ocr-pdf), [PDF to Word](/pdf-to-word), [Draw Signature](/draw-signature) and [Edit PDF](/edit-pdf)."),
              msg("Text extraction and PDF to Excel need a text layer. Scanned pages come back empty."),
              msg("Each input file can be up to 300 MB."),
              msg("It works with apps that support MCP tools. A chat window with no MCP settings can't use it."),
            ]}
          />
        </LegalSection>

        <LegalSection id="source" title={msg("Source code and contributing")}>
          <Rich
            text={t(
              "The server lives in [packages/mcp]({source}) in the KissThePDF repository, under the MIT licence. It bundles the website's own PDF code, so a fix to a tool on the site reaches the server too. To run it from a clone: `npm install`, `npm run build` and `npm test` in packages/mcp, then point your app at `node /path/to/packages/mcp/dist/index.js`. Ideas for new tools are welcome: [open an issue]({issue}) or read [how to contribute](/open-source#contribute).",
              { source: SOURCE, issue: REPO_LINKS.suggestIdea },
            )}
          />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
