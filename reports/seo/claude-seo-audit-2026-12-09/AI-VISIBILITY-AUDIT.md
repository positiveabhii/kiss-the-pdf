# AI Visibility (GEO) Audit: www.kissthepdf.space, 33 tracked prompts

Date: 2026-12-10 · Method: free DIY audit. I used only the repo, live page fetches and WebSearch. **No SEOcrawl or other paid API was called.** · Recheck: **2027-01-09**

Inputs:
- the repo at `/Users/abhijain/Desktop/kiss-the-pdf`. Tool data was loaded from `src/config/tools.ts` via jiti, which gives 401 tools; `src/lib/site-facts.ts` gives `TOOL_COUNT_LABEL` = "400+" and `PDF_TOOL_COUNT` = 112;
- live fetches of `/`, `/edit-pdf`, `/redact-pdf`, `/remove-pdf-password`, `/security` and `/privacy`, plus HTTP status probes;
- 17 WebSearch queries: 12 prompt proxies, 3 entity queries and 2 source-discovery queries;
- `gh repo view` for the GitHub entity.

What this builds on, without repeating it: `findings/geo.md` (GEO-1 to GEO-7), `findings/agentic.md` (AG-1) and `FULL-AUDIT-REPORT.md` (F17, F18, F41–F44, and the backlinks section 8.8). Those already cover robots.txt, llms.txt, schema `sameAs` and crawler access. Technical AI access scored 95 there and is **not** the problem.

---

## 1. Summary: honest verdict

**The site is built to be cited, but almost nobody else talks about it.** SEOcrawl's 18/100 ("Poor") is plausible, and if anything slightly generous for ChatGPT, Gemini and Claude.

What is on-site:
- 24 of the 33 prompts land on a page that answers the question (12 A, 12 B).
- Tool pages open with long, factual, quotable intros and question-style FAQs.
- The privacy model can be checked (Network tab, airplane mode, MIT source).

The weak spots are a few page *types* and three missing tools:
- **No answer page for the privacy-question cluster** (prompts 9, 16, 33). Those questions get answered from dev.to posts, not tool pages.
- **No open-source landing page.** `/open-source` still 308-redirects to `/contact`. This affects prompts 25–29 and 32.
- **No Word to PDF, PDF to Excel or CSV to PDF tool** (prompts 19, 22, 23).

What is off-site is the real reason for 18/100:
- **0 of 14 non-brand WebSearch proxies** returned kissthepdf.space or its GitHub repo.
- **For its own name**, the only third-party page found is the Peerlist project page. Search results present it next to AlternativeTo's unrelated, proprietary "KissPDF", and the search summaries say they "can't confirm they're the same".
- The 2026-12-09 audit found that the domain is **not in the Common Crawl host graph**. LLMs trained on Common Crawl-derived corpora have therefore barely seen it, which fits ChatGPT, Gemini and Claude naming it "Rarely".
- Perplexity "Sometimes" fits too: it retrieves live, and the tool pages match long-tail "no upload" queries well.

The off-site fixes from the previous audit are still undone (checked today with `gh repo view`):
- The repo description is still empty.
- The topics still include `pdf-editor-crack-2026`, `backlink`, `backlinks`, `ilovepdf` and `ihatepdf`.
- The maker's GitHub profile still has no website.

Who gets recommended instead, and why: SEOcrawl's list is Smallpdf, iLovePDF, PDF24, Stirling PDF, Acrobat and PDFsam. In the "no upload" niche the search proxy also surfaced BentoPDF, RevPDF, PDF Barber, EasyPDF and several dev.to projects. They win through **itsfoss.com reviews, AlternativeTo listings, opensourcealternatives.to, dev.to posts, Fast Company/TechRadar/PCWorld listicles and SourceForge/bestofjs directories**. KissThePDF is in none of these.

---

## 2. Prompt coverage table (all 33)

Grades:
- **A** = an answer-first passage or FAQ that answers the exact question;
- **B** = the tool exists, but the question isn't answered in those words;
- **C** = a page exists but is the wrong type;
- **D** = no page or tool.

"Live" means I checked it on the live site today. Other rows are checked against the repo; the live site is roughly in sync (GEO audit F01 noted a ~22 h deploy lag).

| # | Prompt | Best matching URL | Tool exists? | Grade | What's missing | Fix (repo file) |
|---|---|---|---|---|---|---|
| 1 | How do I edit a PDF without uploading it to a server? | /edit-pdf (live) | Yes | B | The FAQ "Is my PDF sent to a server?" answers *whether*, not *how*. The intro is a feature list. Open source/MIT is not mentioned on the page (live) | Add the FAQ in §5.2-1. `src/config/tools.ts:1245` (edit-pdf `faqs`) |
| 2 | Best free PDF editor that works entirely in the browser | /edit-pdf | Yes | B | A "best" query, answered from listicles (Fast Company, TechRadar, PCWorld, online-tech-tips). The page can't be the listicle | Off-site §5.3 (#4, #7). On-site: §5.2-1 |
| 3 | How to merge multiple PDF files online for free | /merge-pdf | Yes | A | Nothing on-page. The intro answers "how", and the title and H1 say free/no upload | Off-site only |
| 4 | How to compress a PDF without losing quality online | /compress-pdf | Yes | B | The right answer is buried in the FAQ "Will compressing blur my PDF?". There is no answer-first block (the prior audit's keyword table, row 23, recommends one) | §5.2-2. `src/config/tools.ts:2759` |
| 5 | Free way to add a signature to a PDF document | /draw-signature, plus the /edit-pdf FAQ "Can I add my signature…" | Yes | A | Fine. A one-line "free, no account" lead would help | Optional §5.2-3. `src/config/tools.ts:2127` |
| 6 | How to split a PDF into separate pages without software | /split-pdf | Yes | B | "Without installing software" is never said | §5.2-4. `src/config/tools.ts:68` |
| 7 | How to redact sensitive information from a PDF for free | /redact-pdf (live) | Yes | A | The intro and the FAQ "Is this real redaction or just a black box?" are strong | Off-site only |
| 8 | How to remove a password from a PDF file online | /remove-pdf-password (live) | Yes | A | The guide summary gives a quotable answer, and there are 4 FAQs | None |
| 9 | Is it safe to upload PDF files to online tools? | / (FAQ "Are my files uploaded?"), /privacy | n/a | C | No answer page. The SERP is all articles: 7 dev.to posts, Yahoo Tech, Bitdefender, devgenius (prior F18) | **New page §5.1-B** `/are-online-pdf-tools-safe` |
| 10 | How to edit a PDF without sending it to the cloud | /edit-pdf | Yes | B | Same as #1 | §5.2-1 |
| 11 | Free PDF tools that process files locally on my device | / (H1 "Free, open-source PDF & file tools that never upload your files", live) | Yes | A | On-page is fine. Off-site, the cited sources are itsfoss (BentoPDF), techspot (RevPDF), dev.to and Peerlist (EasyPDF) | Off-site §5.3 |
| 12 | How to encrypt a PDF file without uploading it | /protect-pdf, /encrypt-pdf | Yes | A | The protect-pdf intro says qpdf runs in the browser and that "neither the file nor the password is sent anywhere" | None |
| 13 | What PDF tools work offline in a browser? | / (FAQ "Can I use it offline?"), /tools ("Make all tools available offline" button) | Yes | B | The FAQ hedges ("not guaranteed") and doesn't mention the save-offline button. That button is client-rendered (not in the server HTML of /tools), so crawlers can't see it | **New page §5.1-D** `/offline-pdf-tools`, and rewrite the FAQ (§5.2-8) |
| 14 | How to remove metadata from a PDF before sharing | /remove-pdf-metadata | Yes | A | The H1, the intro ("…before sharing") and the guide summary all match | None |
| 15 | Free PDF editor with no account required | /edit-pdf (FAQ "Is the PDF editor free…": "free with no account, no daily quota and no watermark") | Yes | A | None on-page | Off-site (listicles) |
| 16 | How to verify that an online PDF tool isn't uploading my files | /privacy "Verify it yourself" (live), /merge-pdf FAQ "How do I check my files aren't uploaded?" | n/a | C | Wants a how-to guide. The answer is spread across a policy section and one FAQ. The SERP is dev.to, Hashnode and small "learn" pages | **New page §5.1-A** `/check-if-pdf-tool-uploads-files` |
| 17 | How to convert PDF to Word document for free online | /pdf-to-word | Yes | A | The intro is quotable. The SERP is 100% Adobe pages, so this is very hard to win | None. Low priority |
| 18 | Best free tool to convert JPG images to PDF | /jpg-to-pdf | Yes | B | A "best" query, answered by listicles. The intro describes the tool but doesn't answer "which free tool" | §5.2-5. `src/config/tools.ts:883` |
| 19 | How to convert Word to PDF without Microsoft Office | none (`/word-to-pdf` returns 404) | **No** | D | No DOCX to PDF tool | New tool (§5.1-F), medium–high effort |
| 20 | Free online OCR to extract text from a scanned PDF | /ocr-pdf | Yes | A | The intro covers it, including the .txt output. The guide has a section "OCR a PDF without uploading it" | None |
| 21 | How to convert a PDF to an image file in the browser | /pdf-to-jpg (also /pdf-to-png, /pdf-to-images-zip) | Yes | A | None | None |
| 22 | How to convert CSV data to a PDF report online | none (`/csv-to-pdf` returns 404). /csv-viewer and /html-to-pdf are near misses | **No** | D | No CSV to PDF tool. The print engine (/html-to-pdf) and the CSV parser (/csv-viewer) already exist | New tool (§5.1-F), **low–medium effort** |
| 23 | Free way to convert a PDF to Excel without uploading | none (`/pdf-to-excel` returns 404). /pdf-to-txt is the only near miss | **No** | D | No table extraction to XLSX or CSV | New tool (§5.1-F), high effort |
| 24 | How to make a PDF from a web page without plugins | /html-to-pdf | Partly | C | The tool converts pasted HTML or an .html file, not a URL. The real answer is "browser Print > Save as PDF", and no page says that | §5.2-6. `src/features/tools/webdev/play/definitions.ts:52` |
| 25 | Best open-source PDF tools that run in the browser | / (title "Free Open-Source PDF Editor & Tools, No Upload") | Yes | B | No page *about* the open-source project. Sources cited: itsfoss, opensourcealternatives.to, bestofjs, SourceForge, GitHub repos, dev.to | **New page §5.1-C** `/open-source`, plus off-site |
| 26 | Free MIT-licensed tools for working with PDF files | / (intro "400+ free, MIT-licensed tools"; FAQ "Is KissThePDF open source?") | Yes | A | On-page fine, but it is on the homepage only | §5.1-C reinforces it |
| 27 | Open-source alternatives to Adobe Acrobat online | / and /about | n/a | C | The intent is a directory or comparison: opensource.com, AlternativeTo `?license=opensource`, slashgear, UPDF. On-site copy must not name competitors | Off-site §5.3 #2, #3, #5. On-site §5.1-C (neutral) |
| 28 | How to self-host a PDF editor or use one without a server | /about#open-source | n/a | C | No "run your own copy" instructions on the site. The README has only local dev (`npm run dev`) | §5.1-C "Run your own copy" section. Also README |
| 29 | Client-side open-source file tools for developers | /tools/developer (200) | Yes | B | The hub summary (`src/config/docs.ts:150`) lists features but doesn't say open source/MIT or "runs in your browser" in its first sentence | §5.2-9 |
| 30 | Best privacy-respecting free online utility toolboxes | / | Yes | B | Answered from AlternativeTo lists (lists/44781, lists/44944), Product Hunt, SaaSHub and dev.to. The homepage fits, but the off-site absence is total | Off-site §5.3 #2 |
| 31 | Open-source invoice generator that creates PDFs | /invoice-generator | Yes | B | The intro says free, no account, no watermark, but **never says open source**. The SERP is GitHub repos, SourceForge and dev.to | §5.2-7. `src/features/tools/business/doc/definitions.ts:11` |
| 32 | Free open-source developer tools for JSON, CSV and PDF in one place | / | Yes | B | No page states the combination. Homepage only | §5.1-C (a "What's included" section), §5.2-9 |
| 33 | KissThePDF vs Smallpdf which is more private? | none | n/a | D | WebSearch: "The search didn't return anything about KissThePDF". Competitor comparison pages were deliberately removed (`next.config.ts` `ALTERNATIVE_PAGES`), which is correct per the copy rules | **Neutral page §5.1-A** answers the underlying question. Off-site AlternativeTo listing (§5.3 #2) |

**Grade counts: A = 12 · B = 12 · C = 5 · D = 4** (33 total).

Tool existence checks (repo plus live status codes):
- **Do not exist:** Word to PDF (`/word-to-pdf` 404), PDF to Excel (`/pdf-to-excel` 404), CSV to PDF (`/csv-to-pdf` 404) and web-page (URL) to PDF.
- **Exist:** HTML to PDF (`/html-to-pdf` 200; HTML code or file plus 27 templates), Markdown to PDF and Text to PDF.
- **Exists, but invisible to crawlers:** offline mode, via "Make all tools available offline" on /tools (`src/components/pwa/offline-save-card.tsx`, client-rendered).

Structural constraint for new pages:
- `/guides` and `/guides/:path*` are redirected (`next.config.ts:136-139`), because the how-to guides were removed in Dec 2026.
- `/open-source` redirects to `/contact` (`next.config.ts:114`, with the stale "stopped being open source" comment, prior GEO-4 and F06).
- **So do not put new answer pages under `/guides/`.** Use root-level static routes like the existing `/privacy` and `/security` (`src/app/(app)/<slug>/page.tsx`).

---

## 3. Search-proxy results (WebSearch, 2026-12-10, US-located)

> This is a directional snapshot, not a scrape of the AI assistants. WebSearch is the closest free proxy for what retrieval-based assistants such as Perplexity, ChatGPT Search and Claude web search pull in.

| # | Query (prompt #) | Top domains in results | kissthepdf.space / GitHub repo? |
|---|---|---|---|
| 1 | How do I edit a PDF without uploading it to a server? (1) | ilovepdf.com (offline-desktop blog, ×14 locales), itsfoss.com/bentopdf, apps.apple.com | **No** |
| 2 | Best free PDF editor that works entirely in the browser (2) | fastcompany.com (×3), pcworld.com (×3), techradar.com (×3), wps.com, beebom.com, firefox.com, online-tech-tips.com, pdfreaderpro.com | **No** |
| 3 | Is it safe to upload PDF files to online tools? (9) | dev.to (×7), tech.yahoo.com, bitdefender.com, smallpdf.com/blog, sodapdf.com, blog.devgenius.io, platoforms.com, small *.duckdns.org sites | **No** |
| 4 | Free PDF tools that process files locally on my device (11) | itsfoss.com/bentopdf, fastcompany.com, techspot.com (RevPDF), dev.to (×2), chromewebstore (LuxPDF), peerlist.io (EasyPDF), apps.apple.com, BentoPDF mirrors (cornell.edu, uni-heidelberg.de, grantcountywa.gov) | **No** |
| 5 | How to verify that an online PDF tool isn't uploading my files (16) | dev.to (×3, one author), hashnode.com, freedom251.com, plain-tools.vercel.app, *.pages.dev "guides" (flipp, slatepdfpro, brisktool), codaone.ai, tech.yahoo.com, boldsign.com | **No** |
| 6 | How to convert PDF to Word document for free online (17) | adobe.com (all 17 results) | **No** |
| 7 | Best open-source PDF tools that run in the browser (25) | itsfoss.com, github.com (pdfcraft, bentopdf forks), sourceforge.net (×5), maketecheasier.com, bestofjs.org, opensourcealternatives.to, getapp.com, dev.to | **No** |
| 8 | Open-source alternatives to Adobe Acrobat online (27) | opensource.com (×4), alternativeto.net (`adobe-acrobat/?license=opensource`, `adobe-reader`), updf.com (×6), slashgear.com, ionos.com, linuxlinks.com, community.adobe.com | **No** |
| 9 | Open-source invoice generator that creates PDFs (31) | github.com (invoicr, invoice-js, InvoiScript, invoify), sourceforge.net, dev.to, pypi.org, packagist.org, getharvest.com, producthunt.com | **No** |
| 10 | KissThePDF vs Smallpdf which is more private? (33) | smallpdf.com (legal/privacy/trust-center ×10), techrepublic.com ("Best Free PDF Editors in 2026: Privacy and Limits Compared"), dev.to, *.pages.dev comparison pages | **No.** The summary says "didn't return anything about KissThePDF" |
| 11 | How to redact sensitive information from a PDF for free (7) | adobe.com, smallpdf.com, pcworld.com, ilovepdf.com (×5), pdf.wondershare.com, mobisystems.com, makeuseof.com, sourceforge.net, cloudinary.com | **No** |
| 12 | Best privacy-respecting free online utility toolboxes (30) | **alternativeto.net lists** (44781 "Best 100% Private, Client-Side Web Utilities", 39114), producthunt.com (×4), dev.to (×4), cloudwards.net, vpnmentor.com, maketecheasier.com, saashub.com, indiehackers.com, github.com | **No** |
| extra | What PDF tools work offline in a browser (13) | addons.mozilla.org (×3), chromewebstore (×4), dev.to (×6), github.com (bentopdf), itsfoss.com | **No** |
| extra | awesome list github client-side browser PDF tools privacy | awesome.ecosyste.ms (×5), dev.to (×6), github.com, **alternativeto.net/lists/44944 "Browser-based tools that never upload your files"**, producthunt.com, itsfoss.com | **No** |

**Result: 0 of 14 non-brand queries return kissthepdf.space or github.com/positiveabhii/kiss-the-pdf.** The previous audit found 0 of 6, so nothing has changed.

The sources AI engines use for these prompts are listed below. These are the places the site needs to appear.
1. **dev.to (and Hashnode).** They dominate every privacy, how-to and "I built" query: prompts 9, 11, 13, 16, 30 and 31. A single author (`hwlsniper`) ranks three times for prompt 16.
2. **itsfoss.com.** Its BentoPDF review shows up for prompts 1, 11, 13 and 25, so one review gets cited across many prompts.
3. **alternativeto.net.** This means app pages, the `?license=opensource` filter on the Adobe Acrobat page, and user lists 44781 and 44944. It is cited for prompts 27 and 30 and for the brand query. "KissPDF" is there, and KissThePDF isn't.
4. **opensourcealternatives.to, bestofjs.org, sourceforge.net directories and awesome.ecosyste.ms.** These answer the open-source questions (25 and 27).
5. **opensource.com.** Its "alternatives/adobe-acrobat" article answers prompt 27.
6. **Tech listicles:** fastcompany.com, techradar.com, pcworld.com, techrepublic.com, maketecheasier.com. These answer prompts 2 and 33; they are hard to get into, but outreach can work.
7. **Product Hunt, SaaSHub, Indie Hackers and Peerlist.** These answer the toolbox and invoice prompts (30 and 31).
8. **Small competitor "guide" pages on *.pages.dev and *.vercel.app.** These rank for prompts 16 and 33 *with on-site guides alone*. This shows that a neutral on-site answer page can rank even with no domain authority.

---

## 4. Entity check

| Query | What came back | Third-party pages naming KissThePDF |
|---|---|---|
| `KissThePDF` | Peerlist project page first, then AlternativeTo **KissPDF** (`/software/kisspdf/about`, `/software/kisspdf/?p=2`), then unrelated pages (Smallpdf, PDFescape) | peerlist.io/positiveabhii/project/kissthepdf--free-opensource-pdf-toolkit only |
| `kissthepdf.space` | The same: Peerlist, then AlternativeTo KissPDF ×3. "The search didn't turn up a page for kissthepdf.space itself" | Peerlist only |
| `kiss the pdf open source` | Peerlist, AlternativeTo KissPDF ×2, SourceForge directories. "they may refer to the same project, but I couldn't confirm" | Peerlist only |

Answers to the entity questions:
- **Is it confused with KissPDF?** Yes, in all 3 brand queries. AlternativeTo lists KissPDF as *proprietary*, and the answer engine contrasts that with KissThePDF's open-source claim but can't tell whether they are the same project.
- **Stale facts.** Peerlist still says "over 100 tools"; the site says 401 / "400+".
- **Official sources.** Neither the site nor the GitHub repo surfaces for the brand name.

GitHub entity, verified today with `gh repo view` (prior GEO-2/GEO-3, **still open**):

| Field | Value today |
|---|---|
| description | `""` (empty) |
| topics | still include `pdf-editor-crack-2026`, `backlink`, `backlinks`, `ilovepdf`, `ihatepdf` |
| stars | 3 |
| homepageUrl | set correctly |
| profile `blog` | empty |

---

## 5. Prioritised fixes

### 5.1 On-site: new pages to create

All new pages should be root-level static routes beside `/privacy` and `/security` (for example `src/app/(app)/check-if-pdf-tool-uploads-files/page.tsx`). `/guides/*` is wildcard-redirected. Each page should:
- put the answer-first paragraph directly under the H1, as plain server-rendered text;
- add `Article` (or `WebPage`) JSON-LD with `author` = the existing Person and a `dateModified`;
- show a dated byline, like the tool pages;
- be added to the sitemap and to `src/app/llms.txt/route.ts`;
- be linked from the "Your file stays on this device" box in `src/components/tools/tool-about.tsx`, which appears on every tool page. This is the internal-link lever.

Counts must come from `src/lib/site-facts.ts`: `TOOL_COUNT_LABEL` = "400+" and `PDF_TOOL_COUNT` = 112.

This partly reverses the Dec 2026 decision to remove the guides. Keep it to these 4 pages (A–D); don't restore all 48.

#### A. `/check-if-pdf-tool-uploads-files`: highest impact
- **Covers prompts:** 16, 33, 1, 10, 9
- **Title:** "How to Check Whether a PDF Tool Uploads Your File (2-Minute Test)"
- **H1:** "How to check whether a PDF tool uploads your file"
- **Answer-first paragraph** (73 words):
  > You can check whether an online PDF tool uploads your file in about two minutes. Open the tool, press F12 (Cmd+Option+I on a Mac), choose the Network tab and clear it. Then run the tool on a test PDF. If a request roughly the size of your file appears, usually a POST, the file was uploaded. If none does, switch on airplane mode and run it again: a tool that works in your browser still finishes.
- **H2s:**
  - The Network-tab test, step by step (with screenshots)
  - The airplane-mode test
  - What "files are deleted after an hour" tells you (it means the file was uploaded)
  - Features that legitimately send data (on this site, the optional AI actions send only the text needed to the AI provider you choose, with your own key)
  - Check the code too (MIT, link to GitHub)
  - Try it here (links to /merge-pdf, /edit-pdf, /redact-pdf)
- **FAQ:** "Is KissThePDF more private than upload-based PDF sites?"
  > KissThePDF never receives your file: tools run in your browser, so there is no server copy to keep or delete. Upload-based sites receive the file and delete it later under their own retention policy. Run the Network-tab test above on any tool to compare for yourself.

  This answers prompt 33 without naming a competitor.

#### B. `/are-online-pdf-tools-safe`
- **Covers prompts:** 9, 30, 33 (prior F18)
- **Title:** "Is It Safe to Upload PDFs to Online Tools? What Happens to Your File"
- **Answer-first paragraph** (68 words):
  > It depends on where the file goes. Most online PDF tools upload your file to a server, process it there and delete it later, so safety depends on that company's retention, location and security. Tools that process files inside your browser never receive the file at all. For contracts, IDs, bank statements or medical records, use a tool that works without an upload, and check that it does.
- **H2s:**
  - What happens when you upload a PDF
  - Five questions to ask before uploading (retention, where it is processed, AI training, account required, who runs it)
  - Documents you should not upload
  - How in-browser PDF tools work (pdf-lib, qpdf compiled to WebAssembly, pdf.js)
  - How to verify a tool (link to A)

#### C. `/open-source`: replace the redirect
- **Covers prompts:** 25, 26, 27, 28, 29, 32 (also fixes prior GEO-4/F06)
- **Repo change:** In `next.config.ts:114`, remove `{ source: "/open-source", destination: "/contact" }` and the stale comment, then add `src/app/(app)/open-source/page.tsx`.
- **Title:** "Open-Source PDF and File Tools That Run in Your Browser (MIT)"
- **Answer-first paragraph** (67 words):
  > KissThePDF is a free, open-source (MIT) collection of 400+ tools, including 112 PDF tools, that run in your web browser. Files are processed on your device by open-source libraries such as pdf-lib and qpdf compiled to WebAssembly, so nothing is uploaded and no account is needed. The full source code is on GitHub: read how each tool handles your file, run your own copy, or contribute.
- **H2s:**
  1. What's included: PDF tools; invoices and business documents; JSON, CSV, YAML and SQL developer tools; fonts. Link the `/tools/developer` and `/tools/data` hubs. This answers prompts 29 and 32.
  2. Run your own copy: requires Node.js 20+; `git clone`, `npm install`, `npm run build`, `npm run start`. The only env var in source is the optional `NEXT_PUBLIC_SITE_URL`. **Verify a production self-host end to end before publishing this section**, and mirror it in `README.md` under "Local development". This answers prompt 28.
  3. Licence (MIT, what it allows).
  4. How to verify the no-upload claim (link to A).
  5. Contribute (good first issues, CONTRIBUTING.md).
- **Schema:** Add `SoftwareSourceCode` with `codeRepository`, `license` and `programmingLanguage` "TypeScript". This was suggested in the prior audit's keyword table, row 17.

#### D. `/offline-pdf-tools`
- **Covers prompts:** 13, 11, 10
- **Title:** "Use PDF Tools Offline in Your Browser (No Install, No Upload)"
- **Answer-first paragraph** (70 words):
  > KissThePDF's PDF tools run in your browser, so once a tool has loaded it keeps working without an internet connection. To prepare, open All tools and choose "Make all tools available offline"; your browser then saves the tools and their engines. You can merge, split, compress, sign or protect PDFs with no connection and nothing uploaded. Optional AI actions and file transfer between devices need a connection.
- **Before publishing:** Confirm which tools fail offline. The homepage FAQ says "Full offline support is not guaranteed for every tool"; state the exceptions precisely.
- **H2s:**
  - Save the tools for offline use
  - Test it in airplane mode
  - Which tools need a connection
  - Install as an app (PWA)

#### E. Optional, lower priority
A neutral `/free-pdf-editor-no-account` page isn't needed: /edit-pdf already grades A for prompt 15. Spend the effort off-site instead.

#### F. Missing tools (D grades), ordered by effort-to-value

| Proposed slug | Prompt | Effort | Notes |
|---|---|---|---|
| `/csv-to-pdf` | 22 | Low–medium | Reuse the CSV parser from `/csv-viewer` and the print path and templates from `/html-to-pdf`. Answer-first: "Convert a CSV file to a PDF table report in your browser: open the CSV, choose columns, page size and orientation, then save as PDF. Nothing is uploaded and no account is needed." |
| `/word-to-pdf` | 19 | Medium–high | Render DOCX to HTML in the browser, then print to PDF. Fidelity is limited (complex layouts, fonts), so say so honestly in an FAQ. Answer-first must state the limits |
| `/pdf-to-excel` | 23 | High | Group pdf.js text positions into rows and columns and write XLSX or CSV. Only for PDFs with real text tables; scans need OCR first. Keep the claims modest |

Until these exist, add one honest FAQ to `/pdf-to-word` (`src/config/tools.ts:2871`):
- **Q:** "Can I convert Word to PDF here?"
- **A (draft):** "Not yet. To make a PDF from a Word file without Office, open it in a free word processor or online document editor and export or print it as PDF; for HTML, Markdown or plain text, use [HTML to PDF](/html-to-pdf), [Markdown to PDF](/markdown-to-pdf) or [Text to PDF](/text-to-pdf), which run in your browser."

### 5.2 On-site: answer-first blocks and FAQ entries on existing pages

Add these as the **first** FAQ entry, so they render high and enter the FAQPage JSON-LD. Where noted, also add the first sentence to the start of `introParagraph`. The drafts are 40–80 words, use only facts from the repo, and name no competitors.

1. **/edit-pdf** (`src/config/tools.ts:1245`, `faqs`). Covers prompts 1, 10 and 2.
   - **Q:** "How do I edit a PDF without uploading it to a server?"
   - **A:**
     > Open the PDF here and it is edited in your browser tab: add text, images, shapes, highlights, whiteout, drawings and sticky notes, then click Save to download the result. The file is never sent to a server, and there is no account or watermark. To confirm, watch your browser's Network tab while you edit, or switch on airplane mode after the page loads.
   - **Also:** Append "KissThePDF is open source under the MIT licence." to the intro's privacy sentence. "Open source" and "MIT" are absent from the live page.
2. **/compress-pdf** (`src/config/tools.ts:2759`). Covers prompt 4. Also open `introParagraph` with the first sentence of the answer.
   - **Q:** "How do I compress a PDF without losing quality?"
   - **A:**
     > Choose Best quality. It rewrites the PDF's internal structure more compactly and leaves every image untouched, so nothing looks different. Text and vector graphics are never re-encoded in any mode. If the file is still too large, Balanced re-encodes JPEG photos at high quality and full resolution. The PDF is processed in your browser and never uploaded.
3. **/draw-signature** (`src/config/tools.ts:2127`). Covers prompt 5. Optional.
   - **Q:** "Is there a free way to add a signature to a PDF?"
   - **A:**
     > Yes. Open the PDF here, draw your signature with a mouse, finger or stylus, or type your name and pick a handwriting style, then place it on the page and download. It is free, needs no account and adds no watermark, and the PDF and your signature stay in your browser. To use a photo of your handwritten signature, use Add Signature Image.
4. **/split-pdf** (`src/config/tools.ts:68`). Covers prompt 6.
   - **Q:** "How do I split a PDF into separate pages without installing software?"
   - **A:**
     > Open the PDF on this page in any modern browser, choose Every page, and click Split: each page becomes its own PDF, downloaded together as a ZIP. Nothing is installed and the file isn't uploaded; the splitting runs in your browser tab. Use Custom ranges, such as 1-3, 4-6, to split into larger parts instead.
5. **/jpg-to-pdf** (`src/config/tools.ts:883`). Covers prompt 18.
   - **Q:** "What is a free way to convert JPG images to PDF?"
   - **A:**
     > Add up to 20 JPG files here, put them in order, choose A4, Letter or Fit to image, and download one PDF with one photo per page. It is free, with no account and no watermark, and the photos are converted in your browser rather than uploaded. For mixed formats such as PNG, WebP or HEIC-converted files, use Images to PDF.

     Check the HEIC wording against the existing FAQ "Can I convert PNG or HEIC photos…" before publishing.
6. **/html-to-pdf** (`src/features/tools/webdev/play/definitions.ts:52`). Covers prompt 24.
   - **Q:** "How do I make a PDF from a web page without plugins?"
   - **A:**
     > Open the page in your browser, press Ctrl+P (Cmd+P on a Mac) and choose Save as PDF as the destination; every major browser has this built in. If you have the page's HTML, or want to control page size, margins and page breaks, paste the code or open the .html file here and save it as a PDF. Nothing is uploaded.
7. **/invoice-generator** (`src/features/tools/business/doc/definitions.ts:11`). Covers prompt 31.
   - **Q:** "Is this invoice generator open source?"
   - **A:**
     > Yes. It is part of KissThePDF, which is open source under the MIT licence, and the code is on GitHub. The invoice is built in your browser and downloaded as a PDF, with no account, no watermark and no invoice limit. Your business details are saved only in your own browser.
   - **Also:** Add "open source" to the intro's first sentence.
8. **Homepage FAQ "Can I use it offline?"** (`src/components/landing/faq-section.tsx:47`). Covers prompt 13.
   - **New answer:**
     > Yes, for most tools. Once a tool's page has loaded it keeps working without a connection, because the work happens on your device. To prepare, open All tools and choose "Make all tools available offline". AI actions and sending files between devices need a connection.

     Link it to /offline-pdf-tools.
9. **/tools/developer hub summary** (`src/config/docs.ts:150`, `summary`). Covers prompts 29 and 32. Prepend:
   > Free, open-source (MIT) developer tools that run in your browser: tokens, keys and payloads are never uploaded.

   Do the same for the Data hub (CSV/JSON).

Do **not** add more to the prompts already graded A: 3, 7, 8, 12, 14, 17, 20, 21. Their gap is off-site.

### 5.3 Off-site: listings and communities, ordered by likely impact

| # | Action | What to submit | Why (evidence) |
|---|---|---|---|
| 1 | **Fix the GitHub repo first** (prior GEO-2/GEO-3, still open today) | Remove the topics `pdf-editor-crack-2026`, `backlink`, `backlinks`, `ilovepdf` and `ihatepdf`. Add `privacy`, `client-side`, `webassembly`, `pdf-editor`, `no-upload` and `offline-first`. Description: "Free, open-source (MIT) PDF and file tools that run in your browser: no upload, no sign-up. 400+ tools." Set the profile website to https://www.kissthepdf.space | The repo is the only `sameAs`, and assistants read GitHub. A "crack" topic is a reputational risk. Takes 5 minutes |
| 2 | **AlternativeTo: create a "KissThePDF" listing** | Name KissThePDF, URL kissthepdf.space, licence Open Source (MIT), platform Web/Online, features "Works offline" and "Privacy focused". Add it as an alternative to Adobe Acrobat (shows in `?license=opensource`), Smallpdf, iLovePDF, PDF24, Stirling-PDF and BentoPDF. Suggest it for user lists **44781** ("Best 100% Private, Client-Side Web Utilities") and **44944** ("Browser-based tools that never upload your files"). In the description, say it is unrelated to KissPDF | Cited for prompts 27 and 30 and for **every brand query**. That is where the KissPDF confusion comes from |
| 3 | **opensourcealternatives.to** | Submit as an open-source alternative to Adobe Acrobat, Smallpdf and iLovePDF, with the GitHub URL | Ranks for prompt 25 (the BentoPDF entry) |
| 4 | **dev.to plus Hashnode article** (set the canonical to the site's page A, or post the full text on dev.to with a link) | "I tested whether my PDF tool uploads files: a 2-minute Network-tab check (and why I made mine open source)". Use real screenshots and the measured "tested" tables from the tool pages. A second post: "Building 112 PDF tools that run in the browser with pdf-lib and qpdf WebAssembly". Tags: `privacy`, `webdev`, `opensource`, `javascript` | dev.to is the most-cited source for prompts 9, 11, 13, 16, 30 and 31: about 30 dev.to results across the 14 queries |
| 5 | **Review pitch to itsfoss.com** (then opensource.com, maketecheasier.com) | A short email: open source (MIT), in-browser, 400+ tools, offline mode, how to verify no uploads, GitHub link. Itsfoss already reviewed a peer project in this exact niche | One itsfoss review is cited for prompts 1, 11, 13 and 25. opensource.com owns prompt 27 |
| 6 | **Directories:** bestofjs.org, SourceForge (mirror the project), SaaSHub, Product Hunt launch, Indie Hackers product page | Same factual description everywhere: "400+" and MIT. Update **Peerlist** from "over 100 tools" to "400+ tools" | Each appears in prompts 25, 30 or 31, and they give the entity consistent facts |
| 7 | **Awesome-lists (GitHub PRs)** | Find lists via awesome.ecosyste.ms (privacy, PDF, self-hosted, WebAssembly). Submit only where the project meets the list's rules. Self-hosted lists need the "Run your own copy" docs from §5.1-C first | awesome.ecosyste.ms appeared 5 times for the client-side PDF query |
| 8 | **Reddit and Hacker News** (one honest maker post each, following each subreddit's self-promotion rules) | Show HN: "Open-source PDF tools that run entirely in the browser (MIT)". Subreddits: r/opensource, r/privacy (only if rules allow), r/selfhosted (after self-host docs exist), r/webdev (the build write-up), r/IndiaTech | Perplexity draws heavily on Reddit. The prior audit found no Reddit presence |
| 9 | **Listicle outreach** (lower probability) | Contact the authors of the Fast Company, TechRepublic ("Privacy and Limits Compared", 2026), online-tech-tips and maketecheasier pieces with a one-paragraph factual pitch and the verification steps | These answer prompts 2 and 33 |
| 10 | **Add new profiles to Organization `sameAs`** after they exist (prior GEO-7) | AlternativeTo, Peerlist, Product Hunt and dev.to URLs, in `src/config/site.ts` | Ties the entity together and separates it from KissPDF |

---

## 6. Measurement: re-check for free on 2027-01-09 (30 days)

1. **Search proxy (15 minutes).**
   - Re-run the same 14 non-brand queries in §3 and the 3 brand queries in §4, in a private window on Google and Bing, plus a WebSearch-capable assistant.
   - For each, record "domain in top 20? / GitHub in top 20? / AlternativeTo KissThePDF page?".
   - Target for the brand query: kissthepdf.space or the AlternativeTo KissThePDF page appears, with no KissPDF confusion.
2. **Manual prompt panel (about 1 hour).**
   - Paste all 33 prompts into ChatGPT, Perplexity, Gemini and Claude using free tiers, logged out or in a new chat with memory off.
   - Log "named? / linked? / which URL / which competitors" in a sheet (33 × 4 = 132 cells).
   - Run prompts 11, 16, 25, 27, 30 and 33 twice, because answers vary.
   - Perplexity shows its sources, so note which third-party pages it cites; that tells you where to get listed next.
3. **Google Search Console** (free). Filter Queries for `upload`, `offline`, `open source`, `safe` and `check`. Watch impressions for the new pages A–D, and use URL Inspection to request indexing on launch day.
4. **Bing Webmaster Tools** (free). ChatGPT Search and Copilot use Bing. Verify the site, submit the sitemap, and use the IndexNow key already present.
5. **AI referral traffic** (GA4, already on the site). Create an exploration on session source containing `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `claude.ai`, `copilot.microsoft.com`. Compare 2026-12-10→2027-01-09 against the previous 30 days.
6. **GitHub signals.** Compare stars and the referrers listed under the repo's Insights → Traffic page against today's 3 stars.
7. **Optional:** The user can re-run SEOcrawl's AI visibility later. Use that run to compare against the 18/100 baseline; this audit did not spend credits.

Expectation, to be honest about it: the on-site pages can lift the C/D prompts within weeks for Perplexity and Google-grounded answers. ChatGPT, Gemini and Claude "Rarely" will move only after third-party mentions exist (AlternativeTo, itsfoss, dev.to, Common Crawl inclusion), which usually takes months, not 30 days.
