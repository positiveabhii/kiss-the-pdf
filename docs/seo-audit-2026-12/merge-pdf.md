# Page Audit: https://www.kissthepdf.space/merge-pdf

Audit date: 2026-12-04. Method: SuperSEO `page-audit` skill. Raw HTML fetched with curl (HTTP 200, Vercel prerender, 259,982 bytes, a real page and not a bot challenge). Competitors fetched as raw HTML (curl) or through WebFetch where curl was blocked. Feature claims were checked against the tool's source code in the local repo (`src/features/tools/organization/MergePdf.tsx`, `ops/merge.ts`, `ops/assemble.ts`, `core/pdf-io.ts`). Nothing in the repo was changed.

**Limits of this audit (stated up front)**
- The search tool available is a US web search API, not a live google.com SERP. "Top 3" below means the top organic tool pages it returned for `merge pdf` and `merge pdf online free`: Adobe Acrobat, Smallpdf and Cloudinary. iLovePDF (usually #1 on Google for this term) and shadcn.io (the closest competitor by positioning: in-browser, no upload) were read as extra benchmarks. Exact Google positions are **not verifiable**.
- The tool UI renders client-side, so the rendered layout, mobile rendering, Core Web Vitals and image dimensions are **not verifiable from fetch**. Where the UI matters I describe it from source code and say so.
- No GSC or traffic data was supplied, so priorities are weighted by severity and how prominent the page is (it is the first tool in the sidebar's "Organization" group, linked from every page).
- A brand search for `kissthepdf merge pdf` returned no kissthepdf.space result in the top 19. The engine doesn't appear to know the domain yet, which fits a young site.

---

## Step 1: What the page contains (from raw HTML)

| Element | Value |
|---|---|
| Title tag | `Merge PDF Files Online Free – No Upload \| KissThePDF` (52 chars) |
| Meta description | `Combine several PDFs into one document. Drag files into order and pick page ranges for each. Works in your browser with no upload and no sign-up.` (145 chars) |
| Canonical | `https://www.kissthepdf.space/merge-pdf` (self, correct) |
| Robots | `index, follow`; googlebot `max-image-preview:large, max-snippet:-1` |
| hreflang | en, hi, pt-BR, x-default (all return 200; /hi/ self-canonicalises) |
| OG / Twitter | Present. og:image = site-wide `/og.png` 1200×630 (not specific to this tool); og:image:alt just repeats the title |
| Meta keywords | Present (Google ignores it) |
| H1 | `Merge PDF Files Online for Free` |
| H2/H3 | H2 About Merge PDF → H2 How to Merge PDF Files Online (H3 ×3 steps) → H2 Frequently Asked Questions (H3 ×5) → H2 Related Tools |
| JSON-LD | WebSite (+SearchAction), Organization (sameAs LinkedIn/Instagram/GitHub), SoftwareApplication+WebApplication (price 0, `browserRequirements: "Requires JavaScript and WebAssembly enabled."`), BreadcrumbList (Home › Organization › Merge PDF), HowTo (3 steps), FAQPage (5 Q&A) |
| Body copy | About 345 words of tool copy (intro about 185, how-to about 50, FAQ about 110). About 480 words including nav |
| Where the copy sits | **All of it is inside `<aside id="tool-info" role="dialog" inert class="... translate-x-full">`**: an off-screen drawer that is inert by default. Visible in `<main>` without interaction: the H1, a "Loading tool" spinner and a status line, "Combine multiple PDF files into one unified document. Runs in this browser · nothing uploaded" |
| Internal links in main content | 6 "Related Tools" links (Split, Organize, Reorder Pages, Compress, Images to PDF, PDF to Word). **No links inside the body copy.** The FAQ names "Images to PDF", "Photo Album" and "Decrypt PDF" tools without linking them |
| External links | None (apart from Buy Me a Coffee in nav) |
| Images | No `<img>` in server HTML |
| Publish / updated date | None (no visible date, no `datePublished`/`dateModified`) |
| Author | `<meta name="author" content="Abhi">` and `rel=author` → GitHub. No visible byline |

**Primary topic and intent:** transactional tool page. The user wants to combine PDFs now.

## Step 2: Primary keyword

**`merge pdf`** (secondary: `combine pdf`, `merge pdf online free`, `merge pdf without upload`). The slug, H1, title, H2 and meta keywords all lead with "merge PDF", and the "No Upload" modifier in the title is the page's chosen differentiator.

## Step 3: SERP research

Results returned for `merge pdf` / `merge pdf online free`: Adobe Acrobat (several locale variants, #1 for both), Cloudinary, Smallpdf, Jotform and PDF-merge Google Workspace add-ons, an iOS app, shadcn.io, developer libraries (npm, JPedal, Telerik, Nutrient, camlpdf), FreeConvert and Soda PDF. The format on top is the same throughout: **a single-purpose tool page with a short how-to and an FAQ**, with brand authority driving the order. Developer-library results suggest Google mixes in a small "merge PDFs programmatically" intent.

| | Adobe Acrobat (#1) | Smallpdf | Cloudinary | iLovePDF (extra) | shadcn.io (extra, same positioning) |
|---|---|---|---|---|---|
| Fetched? | Yes, via WebFetch (paraphrased; curl got 403). Title/meta **not verifiable** | Yes, raw HTML | Yes, raw HTML | Yes, raw HTML | Yes, raw HTML |
| Title | not verifiable | `Merge PDF: Combine PDF Files with Free PDF Combiner` (51) | `Merge PDF` (9) | `Merge PDF files online. Free service to merge PDF` (49) | `Merge PDF Files in Any Order, No Upload` (39) |
| Body words (approx.) | not countable (paraphrased fetch) | about 1,150 incl. footer; about 650 of tool copy | about 1,880 incl. a large unrelated image-API demo; about 450 of merge copy | about 350 (almost all UI strings) | about 2,800 incl. heavy nav; about 900 of tool copy |
| Format | Tool + steps + limits + FAQ | Tool + 6 feature blocks + 5-step how-to + 7 FAQs + blog links | Tool + "why use" features + 3 steps + 5 FAQs + API upsell | Pure tool | Tool + 4 steps + 15+ FAQs grouped by topic |
| Hook | Brand + hard limits (100 files, 500 pages per file, 1,500 output pages) | Mixed formats: PDF + Word/Excel/PPT/JPG/PNG in one merge | Developer API for bulk merges | Easiest merger, Drive/Dropbox import | Nothing uploaded; honest "what doesn't carry over" |
| Trust signals | 4.8/5 from 319,747 votes; deletion policy | 4.8/5 from 741,884 votes; "1 billion users since 2013"; TLS + 1-hour deletion | 4.9 (25 reviews) | Brand | 4.9/5 from 150+ reviews; names pdf-lib as the engine |
| Schema | not verifiable | SoftwareApplication, AggregateRating, HowTo, FAQPage, Breadcrumb, Organization | Product + AggregateRating, FAQPage, Breadcrumb | **None** | WebApplication, HowTo, FAQPage, Breadcrumb |

iLovePDF ranks with about 350 words and no schema, so on this SERP **copy volume is not what decides rankings; brand and link authority are**. For a young domain that means the page has to win on (a) a sharper long-tail angle (`merge pdf without uploading`, `merge specific pages from multiple pdfs`) and (b) CTR from a better snippet. Copy matters mainly as relevance and trust support, and it has to be accurate.

---

## PHASE 0: Content identity

- **What it's trying to do:** get the user to merge files on this page (task completion), and through that build return use, links and brand searches for a 480-tool suite.
- **Content type:** tool landing page that doubles as a **programmatic page** (one template across about 480 tools: the same title formula `X Online Free – No Upload | KissThePDF`, the same drawer, the same JSON-LD set). Programmatic red flags from the reference: obviously templated text and the same copy whatever the data. Spot check: the intros of /split-pdf and /compress-pdf are unique per tool, but they share the same two-part template (a concrete first sentence, then a generic marketing paragraph with "100% locally", "WebAssembly", "confidential ... documents").
- **Journey stage:** most-aware (they know they need to merge PDFs). **Intent:** transactional.
- **Success:** top-10 for long-tail "merge pdf + privacy/no upload/page range" variants, a high SERP CTR from the no-upload angle, task completion, and return visits.
- **Claim vs structure mismatch:** the page presents itself as content-rich (About, How-to, FAQ) but puts all of it in an off-screen inert dialog. Several claims in that copy don't match what the tool does (see D3).

## PHASE 1: Competitive and semantic landscape

### 1A. Per-competitor gaps

**Adobe Acrobat:** states **hard numbers** (100 files, 500 pages per file, 1,500 output pages), the password handling, and that formatting/fonts are preserved. Does better: specificity and social proof (319k votes). Gap to exploit: Adobe needs uploads, deletes files only "unless you sign in", and puts page-level editing behind sign-in. KissThePDF does per-file page ranges free with no account. That is a head-to-head feature win the page never states.

**Smallpdf:** covers mixed-format merging (Word/Excel/PPT/JPG), offline/desktop, Mac and Google Drive questions, "reduce size after merge", plus a blog cluster and 741k ratings. Does better: answers the questions people actually ask next (Mac, Google Drive, size). Gap: Smallpdf's own copy admits uploads, TLS and a one-hour deletion. KissThePDF can answer "Is it safe?" with "there's nothing to delete because nothing is sent". Smallpdf's free tier also has daily task limits (not stated on this page, so not used as evidence).

**Cloudinary:** hard limits (20 MB each, 10 files), a "what can I do with it" use-case FAQ (reports, invoices, portfolio, scans) and an API angle. Does better: concrete limits, and it serves the developer sub-intent. Gap: tiny limits. KissThePDF can state "no per-file cap beyond your device's memory" as a real comparison.

**shadcn.io (same positioning, the most dangerous):** honest FAQ: "What doesn't carry over? Bookmarks (the outline) and the source files' titles and authors don't come along, and fillable form fields may stop being fillable", "pages keep their own size and orientation, so a Letter page and an A4 page can sit in one file", keyboard reordering, file naming, "joined there with pdf-lib", 500 MB per file. Does better: technical honesty and specificity. **It uses the same engine (pdf-lib) as KissThePDF and tells the truth about bookmarks, where KissThePDF's FAQ says the opposite.**

### 1B. Semantic context

- **Core entities:** PDF, merge/combine, page order, page range, bookmarks/outline, internal links/named destinations, form fields (AcroForm), document metadata (title/author), page size (A4/Letter), orientation/rotation, password/encryption (open vs. permissions password), file size, page count, browser memory, pdf-lib, Web Worker/WebAssembly, offline, mobile (iOS/Android), Mac Preview, Google Drive, scans, invoices, bank statements.
- **Expert predicates on the page:** merge, combine, reorder, drag, unlock. **Missing:** interleave, append, insert, extract (pages), exclude/skip, rotate, flatten, compress, rename, preserve/drop (outline), copy (pages "as-is").
- **EAV triples on the page:** almost all qualitative. Specific values: "3 steps", "100% locally". The only good triple, `[merge] [page range per file] [e.g. 1-3, 5, 8-]`, appears only in the meta description and the client UI, never in the indexable copy.
- **Follow-up questions an expert would answer:** What happens to bookmarks, forms and metadata? Can I mix A4 and Letter? Can I merge only certain pages? Can I interleave front/back scans? How big can files be on a phone? Does it work offline once loaded? What's the merged file called? How do I check that nothing is uploaded?

### 1C. Intent alignment

The SERP is dominantly **transactional tool pages**, and this page's format matches. A secondary developer intent ("merge PDFs programmatically") exists but isn't worth chasing here. The biggest opening is the **privacy plus page-range long tail**, where only shadcn.io competes with the same proposition.

---

## SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 3/10 | 🔴 |
| 2. Semantic Depth & Topical Completeness | 4/10 | 🔴 |
| 3. E-E-A-T Signals | 3/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 5/10 | 🟡 |
| 5. Technical On-Page SEO | 6/10 | 🟡 |
| 6. Engagement, Distribution & Discoverability | 4/10 | 🟡 |
| 7. Conversion & Business Impact | 6/10 | 🟡 |
| **TOTAL** | **31/70** |  |

---

## DETAILED FINDINGS PER DIMENSION

### D1. Information Gain & Originality: 3/10
**Strengths**
- The tool has a real differentiator: **per-file page ranges** (`1-3, 5, 8-`, blank = all) during the merge (source: `MergePdf.tsx` line 238, `ops/merge.ts`). Among the competitors read, only shadcn offers page-level selection without an account.
- Merging fully client-side is a real gain over Adobe, Smallpdf and iLovePDF.

**Problems**
- The page-range feature appears **only in the meta description**. The About copy, the how-to and the FAQ never mention it. The one thing this page can say that Adobe can't is missing from the indexable body.
- The About paragraph's second half ("blazingly fast, browser-native PDF merger that eliminates the frustrating file size limits, hourly usage quotas, and cloud privacy vulnerabilities…") is a generic pitch that every no-upload tool site can and does write.
- No numbers, no tested example (e.g. "merged 40 bank statements, 612 pages, 38 MB, in 4 s on a 2021 MacBook Air"), no screenshot.

**Recommendations**
- Lead with the differentiator in the first indexable sentence: "Merge PDFs and keep only the pages you need from each one: type `1-3, 8-` next to a file and only those pages go in."
- Add one **first-party benchmark** table that only you can produce, because you run it locally: files × pages × MB × time on 2 to 3 named devices (laptop, mid-range Android, iPhone). No competitor publishes device-level numbers, and it gives "no limits" a real meaning.
- Add a "How to check nothing is uploaded" box: open DevTools → Network, merge, and see zero requests carrying your file. That is original, checkable proof, and it carries more weight for a closed-source site that can't point to its code.

### D2. Semantic Depth & Topical Completeness: 4/10
**Strengths**
- Covers the basic entity set: order, password, bookmarks, images, privacy, file size.
- The use-case nouns (bank statements, legal annexes, research papers, scans) match Cloudinary's use-case FAQ.

**Problems**
- Quick check: fewer than 5 domain predicates in the body ("merge, combine, arrange, drag, unlock"), so the skill caps D2 at 5. EAV density is about 1 specific value per 345 words, below the cap threshold of 3.
- Subtopic diff. These H2/H3 topics appear in 2+ competitors and are missing here:
  1. **Limits stated as numbers** (Adobe: 100 files / 500 pages; Cloudinary: 20 MB / 10 files; shadcn: 500 MB per file).
  2. **Non-PDF inputs / mixing formats** (Smallpdf, Cloudinary "format versatility", Adobe via Pro trial). The page answers this wrongly (see D3).
  3. **What is preserved vs. lost** (Adobe: fonts/formatting; shadcn: bookmarks, metadata, forms).
  4. **Platform questions**: Mac, mobile, Google Drive, offline (Smallpdf, Adobe).
  5. **Page-level selection / interleaving** (shadcn, Smallpdf thumbnails).
- Missing entities: outline, AcroForm/fillable fields, document metadata, A4 vs. Letter page sizes, rotation, Web Worker/pdf-lib, offline, Mac Preview, compress-after-merge.

**Recommendations**
- See the Semantic Gap Analysis brief below. Add 5 FAQs and one "What carries over" table. Target about 700 to 900 words of tool copy, which is about shadcn's level and still lean.

### D3. E-E-A-T Signals: 3/10
**Experience:** absent. No screenshots, tests or first-person observations.

**Expertise and Trustworthiness: factual errors (checked against source code)**

| Location | Claim on page | What the code does | Severity |
|---|---|---|---|
| FAQ 3 (+ FAQPage JSON-LD) | "Standard page content, bookmarks, and internal links from the original documents are preserved during the merge process." | `assemblePdf` builds a new `PDFDocument` and uses pdf-lib `copyPages`. There is **no outline/bookmark handling anywhere** in `ops/`. Bookmarks are dropped. Internal links that rely on named destinations or the source catalog are likely to break (not tested). AcroForm field dictionaries aren't merged, so forms may stop being fillable. | **High**: a false claim in schema, and a competitor on the same engine documents the opposite |
| FAQ 2 | "Use our Images to PDF or Photo Album tools to convert images to PDF first, **or merge them directly**." | The file input is `accept="application/pdf,.pdf"`. Images can't be merged directly. | High |
| About ¶ | "our merging engine is powered by client-side **WebAssembly**" | Merge uses pdf-lib, which is pure JavaScript. No WASM in `ops/merge.ts`, `assemble.ts` or `core/pdf-io.ts`. The JSON-LD `browserRequirements` repeats the claim. | Medium |
| FAQ 1 + About | "No artificial file size or page count limits" / "unlimited pages" | Technically true (no quota), but the real limit is device memory: every file is read into memory (`openPdfFile`) and the output is built in memory. A phone will fail on large merges. | Medium: should be qualified |
| FAQ 4 | "unlock it first using our Decrypt PDF tool" | The tool's own error message (`pdf-io.ts`) sends users to **Remove PDF Password**. Both pages exist, but the advice is inconsistent. "Decrypt PDF" is unlinked. | Low |
| FAQ 2 | "Photo Album tools" | The page is `/photo-album-pdf`, and it is unlinked. | Low |

**Authoritativeness:** a topical cluster exists (Organization category, 10 sibling tools, breadcrumbs). No visible author or "built by" line. Organization `sameAs` points to personal Instagram/LinkedIn accounts, which is weak for a brand entity. The brand search did not surface the site.

**Trust:** no date, no changelog, no privacy-policy link near the privacy claim. For a closed-source site, "100% locally" is an assertion the user can't check unless the page shows them how.

### D4. Structure, Readability & Time-to-Value: 5/10
**Strengths**
- For a tool user, time-to-value is excellent: the tool is the hero (a spinner in server HTML, then the UI).
- The heading hierarchy is clean (H1 → H2 → H3). Steps and FAQs are short and scannable.

**Problems**
- **All explanatory content is in an off-canvas `inert` drawer** (`aside#tool-info`, `translate-x-full`, `aria-modal=false`, `inert`). A sighted user sees none of it unless they click "About this tool & FAQ". A screen-reader user can't reach it until it's opened, because `inert` removes it from the accessibility tree. Google generally indexes hidden-but-present DOM content, but whether it gets full weight is **not verifiable**. It is a needless risk when a below-the-tool section would cost nothing in UX.
- "About Merge PDF" is rendered twice (drawer header `<p>` plus the H2), so the text reads "About Merge PDF About Merge PDF".
- The About paragraph is one 185-word block with "in seconds" twice in the first two sentences ("Merge PDF files into one document in seconds…", "…into a single organized PDF file in seconds").
- Filler and clichés: "blazingly fast", "frustrating", "cloud privacy vulnerabilities", "intuitive drag-and-drop controls", "single polished PDF file".
- The How-to step 2 says "Drag the file cards up or down", but the UI also offers arrow buttons (line 238: "Drag files or use the arrows"). Keyboard users are left out of the copy.

**Recommendations**
- Move the About/How-to/FAQ into a normal `<section>` below the tool (keep the drawer as a shortcut that scrolls to it, or drop it). This is the highest-leverage structural fix and it is template-wide: about 480 pages get it at once.
- Split the About into 3 short paragraphs: what it does (with the page-range example), how privacy works (with the verify-it tip), and what to expect (limits / what carries over).

### D5. Technical On-Page SEO: 6/10
Priority follows the POP hierarchy (Group A before B, C, D).

**Group A**
- Title (52 chars): has "Merge PDF", "Free" and "No Upload". Good, and stronger than iLovePDF/Cloudinary on CTR. But "Files Online Free" is filler shared by every competitor, and "No Upload" is the page's only hook. The page-range feature isn't in it.
- H1 "Merge PDF Files Online for Free" has the keyword but says nothing about the no-upload angle, so the SERP promise ("No Upload") isn't confirmed on landing.
- Body: about 345 words, all inside the hidden drawer (see D4). The URL `/merge-pdf` is clean.

**Group B**
- H2s are generic ("About Merge PDF", "Frequently Asked Questions", "Related Tools"). No H2 uses a variant such as "combine PDF", "merge specific pages", or "merge PDF without uploading".
- **No contextual in-body internal links.** The FAQ mentions three tools without linking them. Related Tools has 6 links, but Reorder Pages and Organize PDF are the right ones while PDF to Word is weakly related. Missing: Remove PDF Password, Photo Album PDF, Extract Pages, Insert PDF Pages, Add Page Numbers, Edit Metadata (whichever exist).

**Group C:** no images in server HTML, so alt text is n/a.

**Group D**
- Meta description is 145 chars, over the skill's 140-char budget and close to the truncation point. It does sell page ranges, which is good.
- Schema: a full set. FAQPage/HowTo give **no rich results** (HowTo retired Sept 2023, FAQ rich results retired May 2026), so they're entity hints only. The FAQPage asserts the false bookmarks claim. `browserRequirements` claims WebAssembly. The SoftwareApplication has no `featureList`, `screenshot` or `softwareVersion`. Missing `aggregateRating` is correct: don't add it without real reviews.
- AI Overviews / snippet readiness: there's no 40 to 60-word direct answer to "how do I merge PDFs without uploading" and no table. Both are easy to add.

### D6. Engagement, Distribution & Discoverability: 4/10
- Discover: n/a for a tool page.
- Social: OG/Twitter are configured, but og:image is the **site-wide `/og.png`**, so every one of the about 480 tools shares the same card. og:image:alt repeats the title instead of describing the image.
- Nothing shareable or quotable (no stat, no benchmark, no "verify it yourself").
- Behavioral: likely strong for completers (the tool is immediate). Risk: the client-side tool shows only a spinner in HTML, so time-to-interactive on slow mobile is **not verifiable**. A "Recent / Favorites" feature exists in nav, which supports return visits.
- hreflang hi / pt-BR are set up correctly. That is a real long-tail opportunity (Hindi "pdf jodna"-style queries) most competitors serve too, but less carefully.

### D7. Conversion & Business Impact: 6/10
(The goal is tool completion plus return use; there's no paid conversion.)
- The value prop is fairly clear in under 5 seconds: H1 plus the status line "Runs in this browser · nothing uploaded". But "nothing uploaded" sits in small status text rather than near the drop zone (layout **not verifiable** from fetch; inferred from markup order).
- A single CTA (the dropzone) and no sign-up friction, which beats Adobe and Smallpdf.
- No social proof near the action. Adobe shows 4.8/319k and Smallpdf 4.8/741k. A young site can't match that, but it can show proof: "Works offline once loaded", "0 network requests", or a counter of merges done locally (only if it's real and gathered with consent).
- After the merge: chaining to Compress/Add page numbers is good practice (Smallpdf does it). Check that the result screen offers it (client UI, not verifiable here).

---

## SEMANTIC GAP ANALYSIS (content brief)

Add these to the indexable copy, in this order:

1. **Page-range merging** (entity: page range; predicates: select, skip, keep, interleave). EAV: `[page range] [syntax] [1-3, 5, 8-]`, `[blank range] [means] [all pages]`. Example: "Keep pages 1–2 of a contract and append the signed page 9 of another."
2. **What carries over and what doesn't** (entities: outline/bookmarks, link annotations, AcroForm fields, metadata, page size, rotation). Use a 2-column table: Kept = page content, text selectable, fonts, images, page size and orientation (A4 + Letter can mix), rotation, link annotations; Not kept = bookmarks/outline, document title/author, possibly fillable form behaviour. Confirm each row by testing first.
3. **Limits as numbers.** Name the real constraint (device memory) and give tested values per device class. Present the competitor contrast neutrally: Adobe caps at 100 files / 500 pages per file, Cloudinary at 10 files / 20 MB, and here there is no cap other than your device's memory.
4. **Password-protected PDFs**: open password vs. permissions password. The tool rejects encrypted files with a message pointing to Remove PDF Password. Link it.
5. **Images and Office files**: say that merge accepts PDF only, and link Images to PDF / Photo Album PDF / Word to PDF as the step before.
6. **Platforms**: works in Safari/Chrome on Mac, iPhone, Android. State whether it works offline after the first load (check PWA/manifest behaviour). Mention Mac Preview as the built-in alternative, and why someone would use this instead (page ranges, cross-platform).
7. **Privacy proof**: "Open DevTools → Network while merging; no request carries your file." Optionally name the engine (pdf-lib) as shadcn does. It's a trust signal, not a disclosure risk.
8. **Use cases with predicates**: append scanned receipts to an expense report; interleave front/back scans (only if the tool supports it; per-file ranges don't interleave, so link Organize PDF for that).

---

## TOP 5 QUICK WINS

1. **Fix the false bookmarks FAQ (copy + FAQPage JSON-LD).** Change it FROM "Standard page content, bookmarks, and internal links from the original documents are preserved during the merge process." TO "Page content, text, fonts, images and each page's size and rotation are kept exactly. Bookmarks (the outline) and document title/author are not carried over, and fillable form fields may stop being fillable. To add a title, use Edit PDF Metadata." Reason: it's verifiably false against `ops/assemble.ts`, it sits in structured data, and a competitor on the same engine states the truth.
2. **Fix the images FAQ.** Change it FROM "…convert images to PDF first, or merge them directly." TO "Merge accepts PDF files only. Turn photos into a PDF first with [Images to PDF] or [Photo Album PDF], then add that file here." Link both (`/images-to-pdf`, `/photo-album-pdf`).
3. **Remove "WebAssembly" from the merge copy and from `browserRequirements`** in the SoftwareApplication JSON-LD (use "Requires JavaScript"). Rewrite the clause as "Merging runs in your browser using pdf-lib; your files are never sent to a server."
4. **Put the page-range feature in the title, H1 and first sentence.** Title FROM `Merge PDF Files Online Free – No Upload | KissThePDF` (52) TO `Merge PDF Free: Combine PDFs Without Uploading | KissThePDF` (59), and H1 FROM `Merge PDF Files Online for Free` TO `Merge PDF Files in Your Browser – Nothing Gets Uploaded` (55). Reason: "combine" adds the second-largest variant, and the H1 now confirms the title's promise on landing. Put the page-range feature in the first sentence and the meta description (below).
5. **Turn FAQ tool mentions into contextual links** and swap one Related link: link "Decrypt PDF" → `/remove-pdf-password` (matches the tool's own error message), "Images to PDF", "Photo Album PDF". Replace "PDF to Word" in Related with "Extract Pages" or "Remove PDF Password". In-body contextual links are the SearchPilot-tested lever.

## TOP 5 STRATEGIC IMPROVEMENTS

1. **Template change: render About/How-to/FAQ as a visible `<section>` below the tool on all about 480 pages,** not in an `inert` off-canvas dialog. Keep the "About this tool & FAQ" button as a scroll-to anchor. This removes the hidden-content risk across the whole site and fixes the accessibility gap.
2. **Publish a "Limits & performance" block with real local benchmarks** (3 devices × 3 merge sizes, with dates). It's original data no upload-based competitor can produce, it gives "no limits" a defensible meaning, and it's the most quotable or linkable element the page could have.
3. **Build a "what carries over" verification matrix** (bookmarks, links, forms, metadata, mixed page sizes, rotation, encrypted inputs), tested on real files and shown as a table. Then decide whether to *ship* outline preservation (pdf-lib can rebuild the outline by remapping each source's /Outlines to copied page refs). "Keeps bookmarks" would beat shadcn's admitted limitation and match Acrobat.
4. **Make the privacy claim provable for a closed-source site**: a short "Verify it yourself" panel (DevTools Network steps plus a screenshot) and an "offline" badge if the PWA works offline (test: load page, go offline, merge). Link the privacy policy next to the claim. That turns an assertion every competitor makes into evidence.
5. **Per-tool OG images plus a long-tail cluster:** generate a tool-specific 1200×630 card (e.g. "Merge PDF · nothing uploaded") for each tool, and build 2 to 3 supporting pages that link to /merge-pdf with descriptive anchors, targeting proven sub-intents from the SERP: "merge PDF on iPhone without an app", "combine PDFs on Mac without Preview", "merge specific pages from multiple PDFs". Brand/link authority decides this head term (iLovePDF ranks with about 350 words and no schema), so a young domain should win the long tail first and send internal anchor equity to the head page.

---

## REWRITTEN ELEMENTS

**Title tag** (59 chars)
`Merge PDF Free: Combine PDFs Without Uploading | KissThePDF`
(Alternative if the brand suffix is dropped by template: `Merge PDF Files Free – Combine PDFs Without Uploading`, 53 chars.)

**Meta description** (127 chars)
`Combine PDFs in any order and keep only the pages you need (1-3, 8-). Files never leave your browser. No sign-up, no watermark.`

**H1** (55 chars)
`Merge PDF Files in Your Browser – Nothing Gets Uploaded`

**Opening paragraph (replaces the 185-word About block)**
> Merge PDFs into one file in the order you choose, and keep only the pages you need from each: type a range like `1-3, 5, 8-` next to a file, or leave it blank to include every page. The merge happens inside your browser, so your files are never sent to a server. You can check this yourself in your browser's Network tab. There's no account, no watermark and no file quota. The only limit is your device's memory, so a laptop handles bigger merges than a phone.
>
> Pages are copied exactly as they are, with text, fonts, images, page size and rotation intact, so A4 and Letter pages can sit in one file. Bookmarks and the original document titles are not carried over.

**FAQ corrections (copy + FAQPage JSON-LD)**
- *Will bookmarks and links be preserved?* → "Page content is copied exactly, including text, fonts, images, page size and rotation. Bookmarks (the outline) and the source files' title and author are not carried over, and fillable form fields may stop being fillable." (Test internal links before claiming them either way.)
- *Can I merge images along with PDF files?* → "Merge accepts PDFs only. Convert photos first with Images to PDF or Photo Album PDF, then add the result here."
- *Is there a file size or page limit?* → "There's no quota. Files are processed in your device's memory, so the practical limit depends on your device: [tested figures]."
- *Can I merge password-protected PDFs?* → "Not while they're locked. Remove the password with Remove PDF Password (you'll need the password), then add the unlocked copy."

**New FAQs to add** (each answer 25–50 words): "Can I merge only some pages of each PDF?", "Does it work on iPhone and Android?", "Does it work offline?", "How do I check my files aren't uploaded?", "Can I mix A4 and Letter pages?"

---

## Quality gate
- Competitors were actually fetched and read (Smallpdf, Cloudinary, iLovePDF, shadcn as raw HTML; Adobe via WebFetch, paraphrased, title/meta not verifiable). Google positions are not verifiable with the search tool used.
- Semantic gaps named: page-range merging, carry-over matrix (bookmarks/forms/metadata/page sizes), numeric limits, platform/offline coverage, privacy proof, non-PDF input routing (6+).
- The non-obvious findings: the FAQ/JSON-LD claims are contradicted by the tool's own code; the indexable copy is `inert` and off-canvas; the strongest differentiator is in the meta only; and on this SERP authority beats copy volume, so the long-tail strategy and accuracy matter more than word count.

*Side note (repo, not changed):* the local working tree deletes `/guides` routes and the latest commit removed a guides footer link, but the live sidebar still links `/guides` (currently 200). Re-check that nav link after deploying, so it doesn't become a sitewide link to a 404.
