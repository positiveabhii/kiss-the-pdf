import type { Metadata } from "next";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { LegalSection } from "@/components/legal/legal-parts";
import { AnswerFaq, AnswerHeader, AnswerJsonLd, Rich, RichBullets, Steps, type Faq } from "@/components/legal/answer-page";
import { PAGE_SEO, answerPage } from "@/config/seo/pages";
import { pageMetadata } from "@/lib/seo";

const PATH = "/offline-pdf-tools";
const SEO = PAGE_SEO["offline-pdf-tools"];
const { reviewed: UPDATED } = answerPage(PATH);

export const metadata: Metadata = pageMetadata({ ...SEO, path: PATH });

const H1 = "Use PDF tools offline in your browser";

/*
 * Every claim here follows the code: the service worker (public/sw.js), the
 * "Make all tools available offline" card (src/components/pwa/offline-save-card.tsx
 * and offline-store.ts) and the manifest (src/app/manifest.ts).
 */
const ANSWER =
  "KissThePDF's PDF tools run in your browser, so a tool you have loaded keeps working without an internet connection. To prepare, open [All tools](/tools) and choose “Make all tools available offline”; your browser then saves the tool pages and their engines. You can then merge, split, compress, sign or protect PDFs with no connection and nothing uploaded. AI actions, P2P File Transfer and the first OCR run in each language need a connection.";

const headings = [
  { id: "save", text: "Save the tools for offline use", level: 2 },
  { id: "test", text: "Test it in airplane mode", level: 2 },
  { id: "what-works", text: "Which PDF tools work offline", level: 2 },
  { id: "needs-connection", text: "Which tools need a connection", level: 2 },
  { id: "install", text: "Install it as an app", level: 2 },
  { id: "updates", text: "Updates and storage", level: 2 },
  { id: "faq", text: "Frequently asked questions", level: 2 },
];

const SAVE_STEPS = [
  { name: "Open All tools while online", text: "Go to [All tools](/tools) in Chrome, Edge, Firefox or Safari, on a computer or a phone." },
  {
    name: "Choose “Make all tools available offline”",
    text: "The card near the top of the directory saves every tool page, the home page and the directory, plus the scripts, styles and WebAssembly engines they use (qpdf for passwords, the OCR engine and the pdf.js worker).",
  },
  { name: "Wait for it to finish", text: "A progress bar counts the files. When it is done, the card says “Saved on this device” with the date. If some files fail, it lists them and offers Try again." },
  { name: "Use the tools as normal", text: "With or without a connection, open a tool and add your PDF. The work happens on your device either way." },
];

const TEST_STEPS = [
  { name: "Open a saved tool", text: "For example [Merge PDF](/merge-pdf), and let the page load." },
  { name: "Go offline", text: "Switch on airplane mode or turn off Wi-Fi. A small “Offline: saved tools still work” notice appears in the corner." },
  { name: "Run the tool", text: "Add two PDFs and merge them. The merged file downloads to your device with no connection." },
];

const FAQS: Faq[] = [
  {
    question: "What PDF tools work offline in a browser?",
    answer:
      "Any tool that processes files in the browser can, once its code is saved on your device. On KissThePDF that covers the PDF tools, from [Merge PDF](/merge-pdf) and [Compress PDF](/compress-pdf) to [Edit PDF](/edit-pdf) and [Protect PDF](/protect-pdf), after you choose “Make all tools available offline” in [All tools](/tools).",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. Saving for offline use happens inside your browser, with no download or installer. Installing the site as an app is optional; it only adds an icon and its own window.",
  },
  {
    question: "Does a page I opened once work offline without saving everything?",
    answer:
      "Usually, yes. When the offline service is active, a page you open is kept along with the files it loaded, so you can reopen it offline. Use “Make all tools available offline” to be sure every tool is ready before you lose your connection.",
  },
  {
    question: "Why does a page say “You're offline”?",
    answer:
      "That page hasn't been saved on this device yet. Reconnect, open it once or choose “Make all tools available offline” again, and it will open offline next time.",
  },
  {
    question: "Is anything uploaded when I save the tools?",
    answer:
      "No. Saving downloads the site's own pages and code to your browser. Your files are never part of it, online or offline; see [how to check whether a PDF tool uploads your file](/check-if-pdf-tool-uploads-files).",
  },
];

export default function OfflinePdfToolsPage() {
  return (
    <div className="flex gap-10">
      <AnswerJsonLd path={PATH} crumb="Offline PDF tools" headline={H1} description={SEO.description} updated={UPDATED} faqs={FAQS} />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb="Offline PDF tools" h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="save" title="Save the tools for offline use">
          <Steps steps={SAVE_STEPS} />
          <Rich text="The card appears only in browsers that support service workers, the standard way a website keeps working offline. Private or incognito windows usually discard saved files when you close them, so use a normal window." />
        </LegalSection>

        <LegalSection id="test" title="Test it in airplane mode">
          <Steps steps={TEST_STEPS} />
          <Rich text="This is also a quick privacy check: a tool that finishes the job with no connection can't have sent your file to a server. More in [how to check whether a PDF tool uploads your file](/check-if-pdf-tool-uploads-files)." />
        </LegalSection>

        <LegalSection id="what-works" title="Which PDF tools work offline">
          <Rich text="Once saved, the PDF tools that only read and write files on your device work offline, including:" />
          <RichBullets
            items={[
              "[Merge PDF](/merge-pdf), [Split PDF](/split-pdf), [Organize PDF](/organize-pdf) and the other page tools;",
              "[Compress PDF](/compress-pdf), including exact-size targets;",
              "[Edit PDF](/edit-pdf), [Highlight PDF](/highlight-pdf), [Whiteout PDF](/whiteout-pdf) and the other annotation tools;",
              "[Draw Signature](/draw-signature) (drawing with a mouse, finger or stylus), [Fill PDF Forms](/fill-pdf-forms) and [Flatten PDF Form](/flatten-pdf-form);",
              "[Protect PDF](/protect-pdf), [Remove PDF Password](/remove-pdf-password) and [Redact PDF](/redact-pdf);",
              "[PDF to JPG](/pdf-to-jpg), [JPG to PDF](/jpg-to-pdf) and the other image conversions.",
            ]}
          />
        </LegalSection>

        <LegalSection id="needs-connection" title="Which tools need a connection">
          <RichBullets
            items={[
              "**AI actions** in any tool send a request to the AI provider you chose, so they need a connection. The tools themselves still work without AI.",
              "**[P2P File Transfer](/p2p-file-transfer)** sends a file to another device and needs both devices online.",
              "**[OCR PDF](/ocr-pdf)** downloads the language data for each language the first time you use it. Run it once online for every language you need; the browser keeps that data for later.",
              "**Tools that load a font file while building the PDF**, such as the invoice, quotation and receipt makers, Text to PDF, Resume Maker and the typed signature styles in Draw Signature, may stop with a message that the font couldn't be loaded. Use them online, or draw your signature instead of typing it. Downloads from the free font library also need a connection.",
            ]}
          />
        </LegalSection>

        <LegalSection id="install" title="Install it as an app">
          <Rich text="KissThePDF can be installed as a web app (a PWA) that opens in its own window, starts at All tools, and has shortcuts to Merge, Split and Compress PDF. Installing is optional; offline saving works without it." />
          <RichBullets
            items={[
              "**Chrome or Edge on a computer:** click the install icon in the address bar, or choose Install from the browser menu.",
              "**Android:** open the browser menu and choose Install app or Add to Home screen.",
              "**iPhone and iPad:** in Safari, tap Share, then Add to Home Screen.",
            ]}
          />
        </LegalSection>

        <LegalSection id="updates" title="Updates and storage">
          <Rich text="When a new version of the site is available, an “Update available” notice appears with a Reload button; nothing changes under you while you work. To refresh the whole offline copy, choose “Update offline copy” on the same card in All tools. The saved files live in your browser's storage for this site; clearing the site's data in your browser settings removes them." />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
