import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { LegalSection } from "@/components/legal/legal-parts";
import { AnswerFaq, AnswerHeader, AnswerJsonLd, Rich, RichBullets, Steps, type Faq } from "@/components/legal/answer-page";
import { siteConfig } from "@/config/site";
import { PAGE_SEO, answerPage } from "@/config/seo/pages";
import { localizedMetadata } from "@/i18n/page-meta";
import { msg } from "@/i18n/msg";
import { getT } from "@/i18n/server";

const PATH = "/check-if-pdf-tool-uploads-files";
const SEO = PAGE_SEO["check-if-pdf-tool-uploads-files"];
const { reviewed: UPDATED } = answerPage(PATH);

const H1 = msg("How to check whether a PDF tool uploads your file");

export function generateMetadata() {
  return localizedMetadata({ ...SEO, path: PATH }, [H1]);
}

const ANSWER =
  msg("You can check whether an online PDF tool uploads your file in about two minutes. Open the tool, press F12 (Cmd+Option+I on a Mac), choose the Network tab and clear it. Then run the tool on a test PDF. If a request roughly the size of your file appears, usually a POST, the file was uploaded. If none does, switch on airplane mode and run it again: a tool that works in your browser still finishes.");

const headings = [
  { id: "network-tab", text: msg("The Network-tab test, step by step"), level: 2 },
  { id: "airplane-mode", text: msg("The airplane-mode test"), level: 2 },
  { id: "deleted-after-an-hour", text: msg("What \"files are deleted after an hour\" tells you"), level: 2 },
  { id: "read-the-source", text: msg("Read the source code"), level: 2 },
  { id: "what-may-be-sent", text: msg("Requests that are not your file"), level: 2 },
  { id: "try-it", text: msg("Try it on these tools"), level: 2 },
  { id: "faq", text: msg("Frequently asked questions"), level: 2 },
];

const NETWORK_STEPS = [
  { name: msg("Open the tool"), text: msg("Load the PDF tool's page in a desktop browser (Chrome, Edge, Firefox or Safari) and wait until it has finished loading.") },
  {
    name: msg("Open the developer tools"),
    text: msg("Press F12, or Ctrl+Shift+I on Windows and Linux, or Cmd+Option+I on a Mac. In Safari, first turn on Show features for web developers in Settings > Advanced."),
  },
  { name: msg("Choose the Network tab and clear it"), text: msg("Click Network, then the clear button (a circle with a line through it) so only new requests appear. Tick Preserve log so nothing disappears if the page changes.") },
  { name: msg("Run the tool on a test PDF"), text: msg("Use a file you don't mind sharing, a few hundred KB or larger so an upload stands out. Wait for the result and download it.") },
  {
    name: msg("Look for your file in the requests"),
    text: msg("Sort by Size, or filter to Fetch/XHR. An upload shows up as a request, usually POST or PUT, whose request size is close to your file's size. Click it and open Payload or Request to see what was sent. Check the WS (WebSocket) filter too."),
  },
  { name: msg("Wait a moment"), text: msg("Keep the panel open for half a minute after the result appears, in case the tool sends the file in the background after it has finished.") },
];

const AIRPLANE_STEPS = [
  { name: msg("Load the tool while online"), text: msg("Open the tool's page and let it finish loading, so its code is already in your browser.") },
  { name: msg("Disconnect"), text: msg("Switch on airplane mode, or turn off Wi-Fi and unplug the network cable.") },
  { name: msg("Run the tool"), text: msg("Add your PDF and run the job. If you get a finished file, the work was done on your device: a tool that needs a server can't reach one.") },
  { name: msg("Close the tab before reconnecting"), text: msg("A tool could store the file and send it later, so pair this test with the Network tab when it matters.") },
];

const FAQS: Faq[] = [
  {
    question: msg("Is KissThePDF more private than upload-based PDF sites?"),
    answer:
      msg("KissThePDF never receives your file: its tools run in your browser, so there is no server copy to keep or delete. Upload-based sites receive the file and delete it later under their own retention policy. Run the Network-tab test above on any tool, here or elsewhere, to compare for yourself."),
  },
  {
    question: msg("What will I see in the Network tab on KissThePDF?"),
    answer:
      msg("The page's own files (scripts, styles, fonts and the WebAssembly engines) and small Google Analytics page-view requests, which carry no file data. You will not see a request that carries your PDF. The exceptions are described above: OCR downloads its language data the first time, and AI actions or P2P File Transfer send data only when you use them."),
  },
  {
    question: msg("Does a tool that works offline prove it never uploads?"),
    answer:
      msg("It proves the processing happens on your device, which is the important part. It doesn't prove the tool never sends anything later, so for sensitive documents also watch the Network tab, or close the tab before you reconnect."),
  },
  {
    question: msg("Can I check on a phone?"),
    answer:
      msg("The airplane-mode test works on any phone: load the tool, switch on airplane mode, then run it. Mobile browsers don't show a Network tab, so for the full test use a computer, or connect the phone to a desktop browser's remote debugging."),
  },
  {
    question: msg("How do I edit a PDF without uploading it to a server?"),
    answer:
      msg("Use an editor that runs in your browser and confirm it with the tests on this page. On this site, [Edit PDF](/edit-pdf) adds text, images, shapes, highlights, whiteout and drawings in your browser tab, and the edited file is saved to your device."),
  },
  {
    question: msg("Do I have to trust a privacy policy?"),
    answer:
      msg("No. A policy tells you what a company promises; the Network tab shows what your browser actually sends. KissThePDF is also open source under the MIT licence, so you can read exactly what each tool does with a file."),
  },
];

export default async function CheckUploadsPage() {
  const t = await getT();
  return (
    <div className="flex gap-10">
      <AnswerJsonLd path={PATH} crumb={msg("Check if a PDF tool uploads files")} headline={H1} description={SEO.description} updated={UPDATED} faqs={FAQS} />
      <div className="min-w-0 flex-1 space-y-8">
        <AnswerHeader crumb={msg("Check if a PDF tool uploads files")} h1={H1} answer={ANSWER} updated={UPDATED} />

        <LegalSection id="network-tab" title={msg("The Network-tab test, step by step")}>
          <Rich text={msg("Every browser can show each request a page makes. This is the most direct way to verify that an online PDF tool isn't uploading your files.")} />
          <Steps steps={NETWORK_STEPS} />
          <Rich text={msg("**What an upload looks like:** a request whose size is close to your file's, often to an address with words like upload, file, task or convert in it, and usually followed by a download of the result from the same server. **What in-browser processing looks like:** no such request at all; the finished file is built in the page and saved to your device without a round trip to a server.")} />
        </LegalSection>

        <LegalSection id="airplane-mode" title={msg("The airplane-mode test")}>
          <Rich text={msg("This test needs no technical knowledge and works on phones too.")} />
          <Steps steps={AIRPLANE_STEPS} />
          <Rich text={msg("If a tool fails offline, that alone doesn't prove it uploads: it may need to download an engine or a font first. The Network tab tells you which.")} />
        </LegalSection>

        <LegalSection id="deleted-after-an-hour" title={msg("What “files are deleted after an hour” tells you")}>
          <Rich text={msg("A promise to delete your file after an hour, or after processing, means the file was uploaded: a server can only delete what it received. That can be acceptable for many documents, but the file did leave your device, and its safety then depends on that company's storage, staff access, location and security. A tool that runs in your browser has nothing to delete.")} />
          <Rich text={msg("Read more in [Is it safe to upload PDFs to online tools?](/are-online-pdf-tools-safe)")} />
        </LegalSection>

        <LegalSection id="read-the-source" title={msg("Read the source code")}>
          <Rich
            text={t(
              "When a tool is open source you can check what it does with a file. KissThePDF's code is [on GitHub]({github}) under the MIT licence. Things to look for in any web tool's code:",
              { github: siteConfig.contact.github },
            )}
          />
          <RichBullets
            items={[
              msg("calls to fetch, XMLHttpRequest, navigator.sendBeacon or a WebSocket that include file data;"),
              msg("a form or request that sends a file (FormData, multipart/form-data) to a server address;"),
              msg("where the result comes from: built in the page (for example with pdf-lib, pdf.js or a WebAssembly engine), or downloaded from a server."),
            ]}
          />
          <Rich text={msg("Source code shows what a project says it runs; the Network tab shows what the page you loaded actually does. Use both.")} />
        </LegalSection>

        <LegalSection id="what-may-be-sent" title={msg("Requests that are not your file")}>
          <Rich text={msg("A tool that processes files in your browser can still make other requests. On this site you may see:")} />
          <RichBullets
            items={[
              msg("the page's own code, styles, fonts and WebAssembly engines, downloaded to your browser;"),
              msg("Google Analytics page-view requests, which count visits and carry no file data (see the [privacy model](/privacy#cookies-analytics));"),
              msg("a one-time download of OCR language data from a public CDN, the first time you run [OCR PDF](/ocr-pdf) in a language;"),
              msg("optional AI actions, which send only the text that action needs, straight to the AI provider you chose, with your own key, and only when you click one (see [AI tools](/ai-tools));"),
              msg("[P2P File Transfer](/p2p-file-transfer), which is built to send a file, encrypted, to the other browser you share the link with."),
            ]}
          />
        </LegalSection>

        <LegalSection id="try-it" title={msg("Try it on these tools")}>
          <Rich text={msg("Open any of these with the Network tab showing, run it on a test file and look for an upload:")} />
          <RichBullets
            items={[
              msg("[Merge PDF](/merge-pdf): combine several PDFs into one."),
              msg("[Edit PDF](/edit-pdf): add text, images, shapes and highlights."),
              msg("[Redact PDF](/redact-pdf): permanently remove sensitive text."),
              msg("[Compress PDF](/compress-pdf): shrink a PDF to a target size."),
              msg("[Protect PDF](/protect-pdf): add a password with AES-256."),
            ]}
          />
          <Rich text={msg("Want to keep working with no connection at all? See [Offline PDF tools](/offline-pdf-tools).")} />
        </LegalSection>

        <AnswerFaq faqs={FAQS} />
        <PageCta />
      </div>
      <PageToc headings={headings} />
    </div>
  );
}
