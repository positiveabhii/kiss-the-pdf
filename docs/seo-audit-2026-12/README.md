# KissThePDF SEO audit — 4 December 2026

Nine audits of the live site (www.kissthepdf.space), run with the SuperSEO Claude skills
(`page-audit` ×8, `eeat-audit` ×1, github.com/inhouseseo/superseo-skills). Each audit fetched the
live page and its raw HTML, searched the page's main keyword and read the top competitors.
Detailed reports are in this folder.

Limits: the search tool was a US web-search API, not google.com, so exact Google positions are
"not verifiable"; a few competitors (Canva, Fast Company, parts of Adobe) blocked fetching.

## Scores

| Page | Score | Weakest dimension | Report |
|---|---|---|---|
| Home `/` | 42/70 | E-E-A-T 4 | [home.md](home.md) |
| Invoice Generator | 37/70 | E-E-A-T 3 | [invoice-generator.md](invoice-generator.md) |
| PDF to Word | 34/70 | E-E-A-T 3 | [pdf-to-word.md](pdf-to-word.md) |
| Resume Maker | 34/70 | Info gain / Engagement 4 | [resume-maker.md](resume-maker.md) |
| Free Fonts | 33/70 | Semantic depth / E-E-A-T 4 | [free-fonts.md](free-fonts.md) |
| JSON Formatter | 32/70 | Info gain / E-E-A-T 3 | [json-formatter.md](json-formatter.md) |
| Compress PDF | 31/70 | Info gain / E-E-A-T 3 | [compress-pdf.md](compress-pdf.md) |
| Merge PDF | 31/70 | Info gain / E-E-A-T 3 | [merge-pdf.md](merge-pdf.md) |
| Site-wide E-E-A-T | 18/40 (GST pages 16/40) | Authoritativeness 3 | [eeat.md](eeat.md) |

The tools themselves win on features (no upload, no limits, templates, GST); the pages lose on
**trust, visible depth and accuracy of claims**.

## Priority 1 — correctness (fix before anything else)

1. **False technical claims in page copy and structured data.**
   - Compress PDF: claims WebAssembly, font deduplication, metadata stripping, "won't blur", "30–80%" — not what the code does (pdf-lib re-save + JPEG re-encode; Smaller/Target downsample photos).
   - Merge PDF: FAQ says bookmarks are kept (they're dropped) and images can be merged (PDF only); says WebAssembly (it's pdf-lib JS).
   - JSON Formatter: "data stays identical" is false (big numbers lose precision, duplicate keys dropped, `1.50`→`1.5`, numeric keys reordered).
   - Free Fonts: "you can't sell the font files" applies to OFL, not Apache 2.0.
   - Site-wide JSON-LD says every tool "Requires WebAssembly".
   - `/security` claims strict CSP headers — none are sent; it and the Compress how-to say files are "uploaded".
2. **GST rates are out of date.** GST tools offer 0/0.25/3/5/12/18/28 %; since GST 2.0 (22 Sep 2025) the main slabs are 5 % and 18 % plus 40 %. Update rates and show "rates as of <date>" with a link to the official notification (verify against CBIC before shipping).
3. **Copied line.** Compress PDF subtitle "Reduce file size while optimizing for maximal PDF quality." is iLovePDF's wording.
4. **Template bug on most tool pages.** A hard-coded H2 "Compress a PDF to a specific size" (`src/components/tools/tool-page-view.tsx`, preset-links section) appears above unrelated links (fonts, JSON, invoice, resume…).
5. **Mismatched how-to steps.** Compress PDF HowTo/visible steps name "Recommended / Maximum / Low"; the UI uses Best quality / Balanced / Smaller / Target size.
6. **Inconsistent numbers.** Tool counts (399 / 111 / "100+" / ~480), AI tools (70+ vs 89), file-size limit ("no limit" vs 40 MB in a guide).

## Priority 2 — site-wide structure (one change fixes ~480 pages)

1. **Show the copy.** Every tool's intro/how-to/FAQ lives in a closed, off-screen, `inert` "About this tool & FAQ" drawer (icon-only on mobile). Move a visible 150–300-word section below the tool (summary, what it does / doesn't do table, FAQ), keep the drawer optional.
2. **Fix the schema.** Drop the WebAssembly claim where untrue, add `dateModified`, `featureList`, `author`/`publisher`; remove "KissPDF" from `alternateName` (it's a different product at kisspdf.net); don't point Organization `sameAs` at a personal Instagram unless intended.
3. **Relevant internal links.** e.g. JSON Formatter's related tools are EMI / password / gradient; link real siblings and link the tools named in FAQs (Remove PDF Password, Images to PDF, proforma, receipt…).
4. **Keyword cannibalisation.** `/resume-maker` vs `/resume-builder`; `/free-fonts` vs `/tools/fonts`. Pick one main page per term; differentiate or redirect the other.
5. **Per-page social images** instead of the one sitewide OG image.
6. **Before deploying the local deletions** (blog, guides, alternative pages): add redirects for `/guides`, `/guides/*` and the alternative pages, and remove remaining nav/footer/sitemap/llms.txt links to them, or the homepage alone ships ~9 dead links.

## Priority 3 — trust (E-E-A-T)

1. Add `/about` (named maker, location, build story, how tools are tested) and `/terms`; date `/privacy` and `/security`; name the operator; mention Google Analytics cookies.
2. Visible maker byline + "last checked" dates on money/legal pages (GST, invoices) with links to official sources — copy the exam-pages pattern, the site's best-trusted content.
3. Fix off-site profiles: Peerlist still says "open source"; set the GitHub profile's website field.
4. Add a "verify it yourself" block (DevTools Network tab shows no upload; works in airplane mode) and real measured numbers — no competitor offers this proof.

## Priority 4 — per-page rewrites (exact text in each report)

| Page | Title | H1 |
|---|---|---|
| Home | Free PDF Tools That Never Upload Your Files \| KissThePDF | Free PDF tools that never upload your files |
| Compress PDF | Compress PDF to Any Size – Free, No Upload \| KissThePDF | Compress PDF – Reduce File Size Without Uploading |
| Merge PDF | Merge PDF Free: Combine PDFs Without Uploading \| KissThePDF | Merge PDF Files in Your Browser – Nothing Gets Uploaded |
| PDF to Word | PDF to Word Converter – Free, No Upload \| KissThePDF | — |
| Invoice Generator | Free Invoice Generator: 26 Templates, GST & PDF \| KissThePDF | — |
| Resume Maker | Free Resume Maker: ATS Templates, PDF & Word, No Sign-Up | — |
| Free Fonts | 117 Free Fonts for Commercial Use: Preview & Download | Free Fonts for Commercial Use |
| JSON Formatter | JSON Formatter & Validator – Nothing Uploaded \| KissThePDF | — |

Meta descriptions in each report are rewritten to ≤140 characters.

## Priority 5 — growth (off-page)

- Brand searches ("kissthepdf", "kissthepdf merge pdf") returned nothing in the research tool; check in Search Console.
- Links from "best free PDF / invoice / resume tool" roundups will move rankings more than on-page tweaks.
- Original data earns links: a dated compression benchmark, a PDF-to-Word fidelity test, an ATS-parsing test of the resume templates, a sourced "what's actually free" comparison (e.g. ResumeBuilder.com charges for PDF download).
- Missing tools people search for: `/word-to-pdf`, `/docx-to-pdf`.
