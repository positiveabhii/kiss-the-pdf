import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { LegalSection } from "@/components/legal/legal-parts";
import { AnswerFaq, AnswerHeader, AnswerJsonLd, Rich, RichBullets, type Faq } from "@/components/legal/answer-page";
import { siteConfig } from "@/config/site";
import { PAGE_SEO, answerPage } from "@/config/seo/pages";
import { localizedMetadata } from "@/i18n/page-meta";
import { msg } from "@/i18n/msg";
import { getT } from "@/i18n/server";
import { TOOL_COUNT_LABEL } from "@/lib/site-facts";

const PATH = "/are-online-pdf-tools-safe";
const SEO = PAGE_SEO["are-online-pdf-tools-safe"];
const { reviewed: UPDATED } = answerPage(PATH);

const H1 = msg("Is it safe to upload PDF files to online tools?");

export function generateMetadata() {
  return localizedMetadata({ ...SEO, path: PATH }, [H1]);
}

const ANSWER =
  msg("It depends on where the file goes. Most online PDF tools upload your file to a server, process it there and delete it later, so safety depends on that company's retention, location and security. Tools that process files inside your browser never receive the file at all. For contracts, IDs, bank statements or medical records, use a tool that works without an upload, and check that it does.");

const headings = [
  { id: "what-happens", text: msg("What happens when you upload a PDF"), level: 2 },
  { id: "five-questions", text: msg("Five questions to ask before uploading"), level: 2 },
  { id: "dont-upload", text: msg("Documents you should not upload"), level: 2 },
  { id: "uploading-is-fine", text: msg("When uploading is fine"), level: 2 },
  { id: "in-browser", text: msg("How in-browser PDF tools work"), level: 2 },
  { id: "privacy-respecting", text: msg("What makes a free online toolbox privacy-respecting"), level: 2 },
  { id: "verify", text: msg("How to check a tool yourself"), level: 2 },
  { id: "faq", text: msg("Frequently asked questions"), level: 2 },
];

const BUILT_THIS_WAY = msg("KissThePDF is built this way: [{count} free tools](/tools) for PDFs, documents, developer data and everyday jobs, open source on [GitHub]({github}).");

const FAQS: Faq[] = [
  {
    question: msg("Are online PDF tools safe to use?"),
    answer:
      msg("Many are run responsibly, but an upload-based tool always receives a copy of your file, so you are relying on its storage, deletion and security. A tool that runs in your browser removes that risk because the file never leaves your device. For anything confidential, prefer the second kind and verify it."),
  },
  {
    question: msg("Is HTTPS enough to keep an uploaded PDF safe?"),
    answer:
      msg("No. HTTPS protects the file while it travels to the server. It says nothing about what happens once the file arrives: how long it is kept, who can open it, where it is stored or whether it is used for anything else."),
  },
  {
    question: msg("Are in-browser PDF tools completely risk-free?"),
    answer:
      msg("No tool is. In-browser tools remove the server copy, but your own device still matters: browser extensions that can read every page, a shared or work-managed computer, and the downloaded result sitting in your Downloads folder. Use a trusted browser, and delete files you no longer need."),
  },
  {
    question: msg("Is KissThePDF safe for confidential documents?"),
    answer:
      msg("Its tools process files in your browser and never upload them, there are no accounts, and the code is open source under the MIT licence. The exceptions are optional and visible: AI actions send the text they need to the AI provider you choose, with your own key, and P2P File Transfer sends a file to the device you pick. See the [privacy model](/privacy)."),
  },
  {
    question: msg("What should I do if I already uploaded a sensitive PDF?"),
    answer:
      msg("Check the service's privacy policy for its retention period and any way to delete files early, and use it if offered. If the document held passwords or account numbers, change them; if it held identity documents, watch for misuse and follow your bank's or the issuing authority's advice."),
  },
];

export default async function OnlinePdfSafetyPage() {
  const t = await getT();
  return (
    <div className="flex gap-10">
      <AnswerJsonLd path={PATH} crumb={msg("Are online PDF tools safe?")} headline={H1} description={SEO.description} updated={UPDATED} faqs={FAQS} />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb={msg("Are online PDF tools safe?")} h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="what-happens" title={msg("What happens when you upload a PDF")}>
          <Rich text={msg("With an upload-based tool, the job runs on someone else's computer:")} />
          <RichBullets
            items={[
              msg("your browser sends the whole file to the service's server, encrypted in transit by HTTPS;"),
              msg("the server stores it, at least for as long as the job takes, and runs the conversion, compression or edit;"),
              msg("you download the result, which is also stored on the server for a while;"),
              msg("both copies are deleted later, according to the service's retention policy, from its storage and, eventually, its backups."),
            ]}
          />
          <Rich text={msg("Nothing here is unusual or necessarily unsafe. It does mean a copy of your document exists outside your control for a period of time, handled by people and systems you can't inspect.")} />
        </LegalSection>

        <LegalSection id="five-questions" title={msg("Five questions to ask before uploading")}>
          <RichBullets
            items={[
              msg("**How long is the file kept?** Look for a specific retention period, and whether it covers backups and the processed result."),
              msg("**Where is it processed?** The country and the hosting provider decide which laws apply to your file."),
              msg("**Is it used for anything else?** Check whether uploaded documents may be used to train AI models, improve the service or be read by staff."),
              msg("**Do you need an account?** An account links the file to your name and email, and may keep a history of your documents."),
              msg("**Who runs the service?** A named company or person, an address and a way to contact them are a minimum."),
            ]}
          />
        </LegalSection>

        <LegalSection id="dont-upload" title={msg("Documents you should not upload")}>
          <Rich text={msg("Use a tool that works without an upload for anything you would not email to a stranger:")} />
          <RichBullets
            items={[
              msg("ID documents: passports, driving licences, national ID or Aadhaar cards;"),
              msg("bank and card statements, payslips, tax returns and loan papers;"),
              msg("medical records, prescriptions and insurance claims;"),
              msg("signed contracts, NDAs, legal filings and HR documents;"),
              msg("anything containing passwords, account numbers or other people's personal data you are responsible for."),
            ]}
          />
        </LegalSection>

        <LegalSection id="uploading-is-fine" title={msg("When uploading is fine")}>
          <Rich text={msg("Uploading is a reasonable choice when the document is already public or holds nothing sensitive, such as a flyer, a published report, a menu or a class handout, and the service is run by a named organisation with a clear retention policy. Server-based tools can also handle jobs a browser struggles with, such as very large files on a low-memory phone.")} />
        </LegalSection>

        <LegalSection id="in-browser" title={msg("How in-browser PDF tools work")}>
          <Rich text={msg("Modern browsers can run full PDF engines. An in-browser tool downloads its code once, then reads your file into the tab's memory and does the work on your device:")} />
          <RichBullets
            items={[
              msg("[pdf-lib](https://github.com/Hopding/pdf-lib) builds and edits PDFs: merging, splitting, adding text and images;"),
              msg("[pdf.js](https://github.com/mozilla/pdf.js) renders pages and reads their text;"),
              msg("[qpdf](https://github.com/qpdf/qpdf), compiled to WebAssembly, adds and removes AES encryption;"),
              msg("[Tesseract](https://github.com/naptha/tesseract.js), also WebAssembly, recognises text in scanned pages."),
            ]}
          />
          <Rich text={msg("The result is saved straight to your device. There is no server copy to keep, leak or delete. This is how every tool on KissThePDF works, apart from the optional, clearly marked AI and file-transfer features.")} />
        </LegalSection>

        <LegalSection id="privacy-respecting" title={msg("What makes a free online toolbox privacy-respecting")}>
          <Rich text={msg("Whichever toolbox you choose, look for these signs:")} />
          <RichBullets
            items={[
              msg("files and text are processed in the browser, and the site says so on every tool page;"),
              msg("no account is needed, and no daily limit that pushes you to sign up;"),
              msg("the exceptions are named: which features send data, to whom, and when;"),
              msg("the source code is public, so the claims can be checked;"),
              msg("analytics are disclosed, and never include your files or what you type."),
            ]}
          />
          <Rich text={t(BUILT_THIS_WAY, { count: TOOL_COUNT_LABEL, github: siteConfig.contact.github })} />
        </LegalSection>

        <LegalSection id="verify" title={msg("How to check a tool yourself")}>
          <Rich text={msg("You don't have to take any site's word for it, including this one. Two quick tests show whether a tool uploads your file: watch the browser's Network tab while it runs, and run it again in airplane mode. The full steps are in [How to check whether a PDF tool uploads your file](/check-if-pdf-tool-uploads-files).")} />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
