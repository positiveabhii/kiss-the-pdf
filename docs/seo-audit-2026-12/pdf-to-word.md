# Page Audit: https://www.kissthepdf.space/pdf-to-word

Audit date: 2026-12-04. Skill: SuperSEO `page-audit`. No GSC/analytics data was provided, so priorities are weighted by finding severity and page prominence (it is linked from the global sidebar under "Convert", so it's one of the site's top-level tools).

---

## Research log (what was actually read)

**Audited page.** I fetched the raw HTML with curl (HTTP 200, 263 KB, a real page and not a bot challenge). I read the `<head>`, all 6 JSON-LD blocks, the headings and the body text from it. The tool UI renders client-side, so I could not see the rendered tool, its options, mobile rendering or image dimensions. Those are marked "not verifiable from fetch" below.

**Head, read from the raw HTML:**
- Title: `Convert PDF to Word Online Free – No Upload | KissThePDF` (56 chars)
- Meta description: `Turn a PDF into an editable .docx that keeps headings, bold, lists and images, with no watermark. Runs in your browser: no upload, no sign-up.` (142 chars)
- Canonical: self (`https://www.kissthepdf.space/pdf-to-word`). Robots: `index, follow`. `html lang="en"`.
- hreflang: en, hi (`/hi/pdf-to-word`, 200), pt-BR (`/pt/pdf-to-word`), x-default.
- OG/Twitter: complete. og:image is the site-wide `/og.png` (1200x630), not page-specific. og:type is `website`.
- JSON-LD: WebSite (+SearchAction), Organization (sameAs: a personal LinkedIn, a personal Instagram and GitHub), SoftwareApplication+WebApplication (Offer price 0, no rating), BreadcrumbList (Home > Convert > PDF to Word), HowTo (3 steps), FAQPage (6 Q&As, matching the visible FAQ).
- Headings: H1 `Convert PDF to Word (.docx) Online`, H2 About PDF to Word, H2 How to Convert PDF to Word (H3 x3 steps), H2 Frequently Asked Questions (H3 x6), H2 Related Tools.
- Indexable copy: about 600 words in total, nearly all of it inside `<aside id="tool-info" inert aria-modal="false" class="... translate-x-full">`, an off-canvas drawer that is closed by default. Above the fold, the only server-rendered copy is the H1 plus a one-line footer tagline ("Convert a PDF into an editable Word (.docx) document with headings, lists and images. Runs in this browser · nothing uploaded").
- No author, publish date or last-updated date anywhere in the HTML or schema. No images in the copy.
- Internal links: in-body links to `/ocr-pdf` and `/pdf-to-txt`. Related Tools: OCR PDF, PDF to TXT, Extract Images from PDF, Edit PDF, PDF to JPG. No external links.

**SERP.** I could not query Google directly. The available web-search tool (US index) returned these results for `pdf to word`: (1) adobe.com how-to page (Acrobat desktop), (2) adobe.com/acrobat/online/pdf-to-word-converter, (3) tomsguide.com "How to convert a PDF to Word", (4) and (5) microsoft.com "convert PDF to Word" (IE/SG), (6) a Foxit Chrome Web Store listing. A second query, `convert pdf to word online free`, returned Adobe localised converter pages almost exclusively. Exact Google positions are therefore **not verifiable**. KissThePDF did not appear in any result set I saw.

**Competitors read end to end:**
1. **Adobe Acrobat online PDF to Word** (`adobe.com/acrobat/online/pdf-to-word.html`). Read via WebFetch. A curl of the raw HTML returned 403, so its JSON-LD is **not verifiable**.
2. **Tom's Guide, "How to convert a PDF to Word"**. Raw HTML parsed in full (title, meta, schema, body).
3. **Microsoft, convert-pdf-to-word**. The fetch timed out and the curl returned a 12 KB shell. **Not verifiable**, so it's excluded from the comparison.

Two extra tool competitors were read because they are the direct format match for this transactional query. Their SERP positions are not verified.
- **Smallpdf `/pdf-to-word`**. Raw HTML head and schema plus WebFetch body.
- **iLovePDF `/pdf_to_word`**. Raw HTML head plus WebFetch body. Tom's Guide recommends it by name.

---

## Step 2: Primary keyword

**"pdf to word"** (secondary: "convert pdf to word", "pdf to word converter", "pdf to docx"). The slug, the H1 ("Convert PDF to Word (.docx) Online") and the title all lead with it, and the body opens with "Convert PDF to Word".

---

## CONTENT IDENTITY

This is a **transactional tool landing page**. Its job is to get a user to drop a PDF and download a .docx, and to rank for one of the highest-volume, most commercial head terms in the PDF niche. The user is solution-aware to most-aware ("I need this converted now"). Success means ranking on page 1 for long-tail and privacy-modified variants first ("pdf to word no upload", "pdf to word without uploading", "offline pdf to word"), then completed conversions and return visits.

**Mismatch.** The page claims to be an explanatory resource, but it's built so that none of that copy is visible. All ~600 words sit in an `inert`, off-canvas drawer. To a human, the page is an H1 plus a widget. To Google, it is a thin tool page whose supporting copy is hidden behind a click. That copy is also the most honest copy in the SERP about what conversion actually preserves.

Lens applied: Product/tool page and **programmatic page** (one of about 480 templated tool pages). The test that matters is whether this page earns its index slot against Adobe, Smallpdf and iLovePDF, which have domain authority this page lacks.

---

## COMPETITIVE POSITION

| | KissThePDF | Adobe (online) | Smallpdf | iLovePDF | Tom's Guide |
|---|---|---|---|---|---|
| Format | Tool + hidden drawer copy | Tool + feature blocks + FAQ | Tool + feature blocks + FAQ + blog hub | Tool only | How-to article |
| Visible words (approx.) | ~0 visible (~600 in drawer) | ~900 | ~1,000 | ~300 | ~1,180 (incl. modules) |
| Title | Convert PDF to Word Online Free – No Upload \| KissThePDF | Free PDF to Word Converter – Convert PDF to DOCX | PDF to Word Converter: Convert PDF to DOCX for Free | PDF to WORD \| Convert PDF to Word online for free | How to convert a PDF to Word \| Tom's Guide |
| OCR for scans | No, redirects to separate OCR tool | Yes, built in | Pro only | "OCR Premium" | n/a |
| Tables to Word tables | **No** (stated) | Claims yes "in most cases" | Claims layouts kept | Claims "almost 100% accurate" | n/a |
| Privacy model | Never uploaded | Uploaded, deleted unless signed in | Uploaded, TLS, deleted after 1 h, ISO 27001, GDPR | Uploaded | n/a |
| Social proof | None | 4.7/5 from 542,128 votes; "41M+ files" | 4.5/5 from 1,078,771 votes; "1 billion users since 2013"; AggregateRating schema | "Powered by Solid Documents" | Named author (James Archer), 2021 |
| Formats out | .docx | DOCX, DOC, RTF | DOC, DOCX | DOCX | n/a |

**The #1 thing competitors do better:** they show visible, scannable selling copy and trust proof next to the tool (ratings, vote counts, certifications, platform coverage), and they claim to handle the hard cases (scans, tables, multi-column). KissThePDF hides its copy and openly loses on tables and scans.

**The #1 exploitable gap:** every competitor *uploads* the file and then reassures the user about deletion ("deleted after one hour", "deleted unless you sign in"). KissThePDF is the only one where there is nothing to delete, and it's also the only page honest about fidelity. Neither advantage is shown above the fold, and neither is *proven*. Turning "never uploaded" into a demonstrable, testable claim, and "honest fidelity" into a visible what-survives table, is original information that none of the five pages offer.

---

## SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 5/10 | 🟡 |
| 2. Semantic Depth & Topical Completeness | 5/10 | 🟡 |
| 3. E-E-A-T Signals | 3/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 5/10 | 🔴 |
| 5. Technical On-Page SEO | 7/10 | 🟡 |
| 6. Engagement, Distribution & Discoverability | 4/10 | 🟡 |
| 7. Conversion & Business Impact | 5/10 | 🟡 |
| **TOTAL** | **34/70** |  |

---

## DETAILED FINDINGS PER DIMENSION

### Dimension 1: Information Gain & Originality (5/10)

**Strengths**
- It is the only page in the set that tells the truth about fidelity. "Multi-column layouts, tables and forms come out as plain paragraphs and fonts are replaced with a standard one", and "headers, footers and page numbers come through as ordinary text." Adobe claims tables, headers, footers and footnotes convert "in most cases". iLovePDF claims "almost 100% accurate". Honesty is a real differentiator.
- Specific mechanics no competitor explains: "A PDF stores where characters sit rather than how a document is structured". Larger text becomes headings. Numbered lists "keep their original numbers". Every PDF page starts a new Word page. Unreadable images are "skipped and reported".
- A useful workaround for a known weakness: tables to PDF to TXT with "Keep layout".

**Problems**
- None of it is *demonstrated*. There's no sample PDF, no before/after screenshot, and no example output. "I didn't know that" moments exist (the character-position explanation), but they're hidden in a closed drawer.
- The privacy claim is the core differentiator, but it is asserted rather than proven ("the document never leaves your device"). Every competitor also asserts security.

**Recommendations (non-obvious)**
1. **Publish a fidelity matrix as original data.** Convert 5 public test PDFs (a single-column report, a two-column paper, an invoice with a table, a scanned letter, a form) and show a visible table of what survives: headings, bold/italic, lists, images, tables, columns, footnotes, headers/footers, fonts. Mark each as kept, approximated or lost. Optionally add a column for "Word's built-in Open PDF". Tom's Guide says Word's own conversion gives "very rough results" but shows no evidence. This is information gain no competitor has, and it's naturally citable by AI Overviews.
2. **Make "never uploaded" falsifiable.** Add a short "Check it yourself" box: "Load the page, turn off Wi-Fi, convert. It still works." Or "Open DevTools > Network and watch: no request carries your file." A testable claim is information gain. "Secure" is not.

### Dimension 2: Semantic Depth & Topical Completeness (5/10)

**Strengths.** Good entity coverage for format mechanics: .docx, Office Open XML, Microsoft Word, LibreOffice Writer, Google Docs, Apple Pages, OCR, text layer, scanned PDF, page range ("1-3, 5"). Domain predicates are present: *rebuild, approximate, scale, place, skip, report, convert, download*. There are a few EAV triples (`[output] [format] [Office Open XML]`, `[range] [syntax] [1-3, 5]`, `[unreadable image] [behaviour] [skipped + reported]`).

**Problems.** The EAV density is low: no numbers for size, page count, speed or browser support. There are only ~5 domain-specific predicates beyond the generic ones (the quick-check rubric caps this at 5).

**Competitor subtopics that are missing from the audited page:**
- **Password-protected / encrypted PDFs** (Adobe FAQ). Not mentioned, although the site has `/remove-pdf-password`.
- **Output formats: DOC vs DOCX vs RTF** (Adobe). Only .docx is offered and there's no explanation of why.
- **Devices and platforms: Mac, Windows, iOS, Android, Linux** (Adobe, Smallpdf). Not mentioned. `browserRequirements` in schema says "JavaScript and WebAssembly", but no visible copy covers phones.
- **Large files / limits** (Smallpdf: "How to convert a large size PDF"; Adobe: daily limits). Not mentioned. A browser-only tool has a real, specific constraint (device memory). Say what it is.
- **Batch / multiple files** (Adobe, Tom's Guide, iLovePDF). Not mentioned.
- **Alternatives: Word's built-in "Open PDF", Google Docs** (Tom's Guide, Microsoft per SERP snippet). Not mentioned. Explaining when to use Word's built-in route versus this tool is expert content.
- **Editing after conversion: track changes, reuse sections** (Smallpdf). Not mentioned.
- **OCR languages** (iLovePDF lists 25). Not covered on this page; it's a handoff to OCR PDF.

### Dimension 3: E-E-A-T Signals (3/10)

Scored with `eeat-scoring-rubric-compact.md`.

- **Experience (2/10):** zero dated, first-person or screenshot evidence. The 30-second heuristic count is 0.
- **Expertise (6/10):** this is the strongest component. The copy discusses when the tool does *not* work (scans, tables, columns, fonts) and explains *why* (PDF stores glyph positions, not structure). Tradeoffs are acknowledged.
- **Authoritativeness (2/10):** no author, no "who built this", a young domain, and no external citations. Organization `sameAs` points to a personal Instagram (`abhii__jainn`), which reads as a weak entity signal for a brand. The topical cluster is decent (OCR, TXT, Edit, Extract Images), but the reverse conversion **Word to PDF does not exist** (`/word-to-pdf` and `/docx-to-pdf` both return 404). That's a hole in the conversion cluster.
- **Trustworthiness (4/10):** the privacy claim is strong but unproven. There's no last-updated date, and no visible link to a privacy policy or "how it works" methodology from this page. Unlike Smallpdf (1,078,771 votes) and Adobe (542,128 votes), there is no social proof, which is the right call given there's none to show; don't fabricate any.

**Red-flag check:** FAQ schema questions match natural user language and the visible text, so no gaming tells. The SoftwareApplication schema has no AggregateRating, which is correct; don't add one without real reviews.

### Dimension 4: Structure, Readability & Time-to-Value (5/10)

**Time-to-value.** For a tool user it's immediate, because the widget is the H1's neighbour (inferred from the layout; the rendered UI is not verifiable from fetch). For a reader or crawler it's poor: the explanatory copy needs a click on "About this tool & FAQ" and sits in an `inert` aside with `translate-x-full`. Google usually indexes collapsed content, but it gives zero visible on-page reinforcement, and the drawer contents get no user engagement.

**Structure.** The heading hierarchy is clean (H1 > H2 > H3). The H2 "About PDF to Word" is vague. The drawer header `<p>About PDF to Word</p>` duplicates the H2 immediately below it.

**Language quality: specific issues**
- **About paragraph, sentences 1 to 3: redundancy.** "Convert PDF to Word to get an editable .docx with real paragraphs, headings and lists instead of loose lines. Turn a PDF into a Word document you can edit. The converter reads the text of each page and rebuilds it as real paragraphs instead of loose lines". Three sentences say the same thing, and "real paragraphs … instead of loose lines" appears twice within 40 words. The first sentence reads like a keyword prefix that was bolted onto an existing paragraph.
- The About block is a single ~200-word paragraph, which is too long for screen reading. Split it into "What's kept" / "What changes" / "Privacy".
- HowTo step 1 "Drop your PDF into the PDF to Word tool" is filler. Mention the file picker, multiple-page ranges, etc.
- No spelling or grammar errors were found.

### Dimension 5: Technical On-Page SEO (7/10)

Scored with `pop-test-hierarchy.md` and worked Group A, then B, then C, then D.

**Group A**
- **Title (56 chars):** includes "Convert PDF to Word", "Online", "Free" and "No Upload". It's solid and has a differentiator the competitors lack ("No Upload"). It's missing "Converter" and "DOCX", which Adobe and Smallpdf both include ("…Convert PDF to DOCX"). Minor tweak only.
- **H1 "Convert PDF to Word (.docx) Online":** good, and contains the keyword plus the format.
- **URL `/pdf-to-word`:** ideal.
- **Body content:** this is the weak Group A element. About 600 words, all inside a closed, `inert` drawer. Group A body weight is the biggest on-page lever here.

**Group B.** The H2s include the keyword ("How to Convert PDF to Word"). The internal anchors pointing *to* the page are just the sidebar "PDF to Word". In-body contextual links *from* this page are only 2 (OCR PDF, PDF to TXT). Add contextual links to `/remove-pdf-password`, `/compress-pdf` and `/edit-pdf` where the copy discusses them.

**Group C.** No images in the copy and no alt text to evaluate. The rendered UI is not verifiable from fetch.

**Group D**
- **Meta description (142 chars):** slightly over the 140 target. It's a decent CTR line, but it leads with features and puts the differentiator ("no upload") last.
- **Schema:** valid and consistent with the visible text. HowTo and FAQ rich results are retired (How-to in Sep 2023, FAQ in May 2026), so expect **no rich result** from either. They still help machine parsing. SoftwareApplication without `aggregateRating`/`review` isn't eligible for software rich results. Adding `featureList`, `fileFormat`/`supportedFile`, and `isAccessibleForFree: true` would strengthen entity extraction at no risk.
- **Featured snippet / AI Overview readiness:** the FAQ answers are crisp and quotable (e.g. "Does it work on scanned PDFs? Not directly…"). There's no comparison table, which is the format AI Overviews pull for "best way to convert pdf to word".

**Other technical notes**
- Self-canonical, `index, follow`, hreflang en/hi/pt-BR/x-default all present. The page is in the sitemap.
- robots.txt allows AI crawlers explicitly, which is good for AI-citation visibility.
- The global nav links to `/guides` (200 live). The local working tree has `src/app/(app)/guides/*` deleted. If that ships without removing the nav link, every tool page, including this one, will carry a sitewide link to a 404. Check before deploying.

### Dimension 6: Engagement, Distribution & Discoverability (4/10)

- **Discover:** not applicable to a tool page. The og:image is the generic site `/og.png`, not a page-specific image.
- **Social:** OG and Twitter tags are complete, but the image is generic. A page-specific card ("PDF → DOCX, never uploaded") would make shared links self-explanatory.
- **Behavioural:** a converted user has no reason to stay or return. There's no "next step" CTA after download (e.g. "Need it back as PDF?", which the site doesn't support). Pogo-sticking risk is high on scanned PDFs: the tool "tells you" there's no text and points to OCR PDF, a separate tool and a second round-trip. Adobe handles scans in one step.
- **Mobile rendering:** not verifiable from fetch.

### Dimension 7: Conversion & Business Impact (5/10)

The business goal is tool usage and return visits; it's free, with "Buy me a coffee" in the nav.
- **The value prop in 5 seconds is ambiguous.** The H1 says "Convert PDF to Word (.docx) Online", which is identical in meaning to every competitor's. The real differentiator ("never uploaded") appears only in the footer tagline and the drawer.
- **Friction is low:** no sign-up and no watermark. That beats Adobe, where re-downloading or sharing can require sign-in.
- **Social proof:** none. An honest substitute is the count of conversions done locally, if it's tracked in a privacy-preserving way. Otherwise use the testable-privacy box (D1, recommendation 2).
- **The scanned-PDF dead end is a conversion leak.** It's the single most common failure case for "pdf to word" users, and it's handled with a redirect.

---

## SEMANTIC GAP ANALYSIS

Built with `semantic-entity-checklist.md`.

**Entities present in competitors and missing here:** password/encrypted PDF (Adobe), DOC and RTF (Adobe), Mac / Windows / iOS / Android / Linux (Adobe, Smallpdf), batch conversion (Adobe, Tom's Guide), Microsoft Word built-in PDF conversion / "Open with Word" (Tom's Guide, Microsoft), Google Drive / Dropbox import (iLovePDF), track changes / comments (Smallpdf), file-size limits (Smallpdf, Adobe "daily limits"), OCR languages (iLovePDF), footnotes (Adobe).

**Predicates to add:** *reflow, extract, detect (text layer), recognise (OCR), unlock/decrypt, embed (fonts), preserve, flatten, paginate, batch.*

**EAV triples to state with values** (only where true; verify against the tool):
- `[conversion] [location] [in-browser, WebAssembly]`
- `[max practical file size] [limit] [X MB / Y pages on a typical phone/laptop]`
- `[output] [formats] [.docx only]` plus why
- `[password-protected PDF] [support] [yes/no; use Remove PDF Password first]`
- `[conversion] [network requests carrying the file] [0]`
- `[tables] [output] [paragraphs, not Word tables]` (already present)

**Content brief: what to add (visible, not drawer-only)**
1. A "What survives conversion" table, with columns for this tool and Word's built-in Open PDF, plus a sample before/after image.
2. FAQ additions: "Can I convert a password-protected PDF?", "Is there a file size or page limit?", "Does it work on iPhone/Android?", "Can I convert several PDFs at once?", "Why .docx and not .doc?", "Should I just open the PDF in Word instead?"
3. A "Check it yourself: offline test" privacy box.

---

## TOP 5 QUICK WINS

1. **Surface a visible 2 to 3 line summary below the tool (not in the drawer).** Use the rewritten opening paragraph below, plus a 6-row "Kept / Approximated / Not converted" mini-table. This moves Group A body content into a visible, engaged-with position. Keep the full FAQ in the drawer if the design requires it.
2. **Fix the redundant opening of the About paragraph.** Change FROM "Convert PDF to Word to get an editable .docx with real paragraphs, headings and lists instead of loose lines. Turn a PDF into a Word document you can edit. The converter reads the text of each page and rebuilds it as real paragraphs instead of loose lines: …" TO the rewritten opening paragraph below. It removes a duplicated phrase and a keyword-stuffed lead sentence.
3. **Meta description:** change FROM the current 142-char version TO `Convert PDF to editable Word (.docx) free. The file is converted in your browser, never uploaded. No sign-up, no watermark.` (123 chars). The differentiator moves into the first half, where it survives truncation and contrasts with every competitor that uploads.
4. **Add three FAQ entries with internal links:** password-protected PDFs (link `/remove-pdf-password`), large files (link `/compress-pdf`) and phones/tablets. These close Adobe's and Smallpdf's FAQ gaps and add contextual internal links (SearchPilot-style in-body links).
5. **Title tag:** change FROM `Convert PDF to Word Online Free – No Upload | KissThePDF` (56) TO `Free PDF to Word Converter: Editable DOCX, Never Uploaded` (57, brand dropped) or keep the brand with `PDF to Word Converter – Free, No Upload | KissThePDF` (52). This adds "Converter" (in both Adobe's and Smallpdf's titles) and keeps the unique hook. It's a small change; the current title is already good, so test it rather than assume a lift.

## TOP 5 STRATEGIC IMPROVEMENTS

1. **Handle scanned PDFs in-flow.** When no text layer is detected, offer "Run OCR and convert" inside this tool instead of sending users to another page. Scans are the top failure case, and Adobe does it in one step. This is the biggest gap in satisfying search intent.
2. **Convert tables to real Word tables (at least simple ruled grids).** The page currently says "No" to the third FAQ. That's honest, but it's a capability gap against every competitor's claim. Even "simple tables with visible borders become Word tables" changes the answer.
3. **Publish the fidelity benchmark** (D1, recommendation 1) as a visible section on this page and as a standalone linked resource. It's original data that earns links and AI-Overview citations, and it's something a young domain can own when it can't win on authority.
4. **Build the reverse leg of the cluster: Word to PDF.** `/word-to-pdf` and `/docx-to-pdf` return 404. "word to pdf" is the sibling head term, and every competitor's PDF-to-Word page links to it. Without it, the conversion cluster has a visible hole.
5. **Add an authorship and trust layer:** a short "Who builds KissThePDF / how the converter works" page (engine, WebAssembly, no network calls), linked from this page with a last-updated date and a changelog line ("Lists now keep original numbering — Nov 2026"). Replace the personal Instagram in Organization `sameAs` with brand-owned profiles, or remove it.

---

## REWRITTEN ELEMENTS

**Title tag**
- Option A (with brand): `PDF to Word Converter – Free, No Upload | KissThePDF` (**52 chars**)
- Option B (no brand): `Free PDF to Word Converter: Editable DOCX, Never Uploaded` (**57 chars**)

**Meta description**
`Convert PDF to editable Word (.docx) free. The file is converted in your browser, never uploaded. No sign-up, no watermark.` (**123 chars**)

**H1**
Keep it: `Convert PDF to Word (.docx) Online`. Or, if you want the differentiator in the H1: `PDF to Word Converter: Editable .docx, Nothing Uploaded`.

**Opening paragraph / hook** (replaces the first three sentences of About; place it visibly below the tool)
> Convert a PDF to an editable Word (.docx) file in your browser. Headings, bold, lists and images are rebuilt; the PDF is never uploaded, so there is no sign-up, no watermark and no server copy to delete afterwards.

(214 chars.) The last clause deliberately contrasts with the competitors' "deleted after one hour" and "deleted unless you sign in" messaging.

**Sections with factual errors.** None found. The page's claims are internally consistent with its schema. Claims about the tool's behaviour (limits, mobile support) could not be verified because the UI renders client-side. Verify them before adding the FAQ entries above; do not publish "no daily limit" or any size figure unless it's tested.

---

## Quality gate

- Competitors fetched and read: Adobe online (body; schema not verifiable, 403), Tom's Guide (full raw HTML), Smallpdf and iLovePDF (supplementary tool competitors, head and body). Microsoft was **not verifiable** (timeout) and was excluded. Google rank positions were **not verifiable**; the SERP came from a non-Google search tool.
- Semantic gaps identified: 10 named entities, 10 predicates, 6 EAV targets.
- Rewrites are char-counted (counted with Python `len()`).
