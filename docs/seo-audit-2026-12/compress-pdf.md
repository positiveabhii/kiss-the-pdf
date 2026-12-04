# Page Audit: https://www.kissthepdf.space/compress-pdf

Audit date: 2026-12-04. Method: raw HTML fetched with curl (HTTP 200, 264 KB, the real page and not a bot challenge), plus the live SERP and competitor pages fetched the same day. Where the page makes claims about how the tool works, I checked them against the tool's source code (read only; the repository was not changed).

---

## Step 1: What is on the page

| Element | Value (from raw HTML) |
|---|---|
| Title tag | `Compress PDF Online Free – No Upload \| KissThePDF` (49 chars) |
| Meta description | `Shrink a PDF for email or web forms: choose Best quality, Balanced, or Smaller, or set a target size. In your browser, with no upload and no sign-up.` (149 chars) |
| Canonical | `https://www.kissthepdf.space/compress-pdf` (self, correct) |
| Meta robots | `index, follow` |
| H1 | `Compress PDF Files to a Smaller Size`. Above it is an eyebrow label that reads "Read". |
| H2 / H3 | H2 "About Compress PDF" > H2 "How to Compress PDF Files Online" (3 step H3s: Upload PDF Document / Select Compression Level / Compress and Download) > H2 "Frequently Asked Questions" (5 question H3s) > "Compress a PDF to a specific size" > "Related Tools" |
| Indexable copy | About 330 words of real copy: one intro paragraph of about 180 words, 3 steps and 5 FAQs. The rest of the roughly 556 words of visible text is navigation. |
| Where that copy sits | Inside `<aside id="tool-info" role="dialog" inert aria-modal="false" class="... translate-x-full">`. It is in the server HTML, but it starts off-screen and `inert`, and opens only when the user clicks "About this tool & FAQ". |
| Internal links in the body | 8 target-size pages (/compress-pdf-to-20kb … /compress-pdf-to-2mb) and 6 related tools (Merge, Split, PDF to JPG, PDF to Word, Crop, Flatten). Every anchor is descriptive. The sidebar links to categories, /guides, /contact and /ai-tools. |
| External links | Only Buy Me a Coffee. No authoritative sources are cited. |
| JSON-LD | WebSite (with SearchAction), Organization (sameAs links go to a personal LinkedIn, Instagram and GitHub), SoftwareApplication + WebApplication (price 0), BreadcrumbList (Home > **Reading** > Compress PDF), HowTo (3 steps), FAQPage (5 Q&As) |
| Open Graph / Twitter | Present. og:image is the sitewide `/og.png` (1200×630, returns 200). og:type is `website`. |
| Publish / updated date | None on the page and none in the schema |
| Author byline | None visible. There is a `<meta name="author" content="Abhi">` tag and a `rel=author` link to GitHub. |
| Tool UI | Rendered client-side. Its actual look, mobile layout and image dimensions are **not verifiable from fetch**. The server HTML includes the subtitle "Reduce file size while optimizing for maximal PDF quality." and "Runs in this browser · nothing uploaded". |

## Step 2: Primary keyword

**"compress pdf"**. The slug is `/compress-pdf`, the H1 and title both start with "Compress PDF", and the eight target-size child pages mark this page as the hub for the "compress pdf" head term. Its modifiers ("online free", "no upload") are secondary.

## Step 3: SERP research

Caveat: my search tool is a web-search API, not a live Google SERP with positions. For "compress pdf" it returned Adobe (adobe.com/uk/acrobat/how-to and /acrobat/online/compress-pdf), Sejda (/compress-pdf), Smallpdf (/compress-pdf), the Adobe PDF Services API docs and an npm package. A second, broader query ("compress pdf online free reduce file size") returned Adobe, Smallpdf, PDFgear, Xodo, Foxit, PDF2Go, PDFResizer, apitemplate.io, freepdfconvert and pdfFiller. **Exact Google positions are not verifiable.** iLovePDF did not appear in either result set. I fetched it anyway because it is the obvious market leader, and the comparison turned up something important (see D1).

**Top 3 audited (they appear across both result sets):**

| | Adobe Acrobat online | Smallpdf | Sejda |
|---|---|---|---|
| URL | adobe.com/acrobat/online/compress-pdf.html | smallpdf.com/compress-pdf | sejda.com/compress-pdf |
| How read | WebFetch (curl got a 403, so the raw `<head>` was **not verifiable**) | Raw HTML + text | Raw HTML + text |
| Title | not verifiable (the apparent page title is "Compress PDFs for free - Reduce PDF file size online") | "Compress PDF: Reduce PDF File Size with Free Compressor" | "Compress PDF online" |
| Format | Tool + benefit blocks + 8-question FAQ + resources | Tool + benefit H2s + security section + 10-question FAQ + tutorial hub | Tool + technical how-it-works explainer + advanced options |
| Main copy | about 1,100–1,300 words | about 700–800 words (1,325 including navigation) | about 350 words of explainer, plus an options panel in the HTML |
| Angle | "Adobe invented PDF"; files up to 2 GB; High / Medium / Low levels; worked example "10 MB → under 2 MB"; typical reduction 50–80% | "Up to 99%", "1 billion users since 2013", Swiss-made, ISO 27001, GDPR, TLS, files deleted after 1 hour | Transparent algorithm: JPEG quality 65%, default 72 PPI, options for 144/288/720 PPI, grayscale, "Faster" mode that skips small images, removes unused fonts |
| E-E-A-T | 4.6/5 from 292,354 votes; 750M+ monthly users; brand authority | 4.5/5 from 533,132 votes; certifications; mobile apps | Precise technical values; company (Sejda BV, Amsterdam); support email |
| Schema | not verifiable (no raw HTML) | FAQPage, HowTo, BreadcrumbList, AggregateRating, Offer | none in the raw HTML |

iLovePDF (extra check): title "Compress PDF online. Same PDF quality less file size". The indexable copy is about 30 words; it wins on brand, not content. Its H2 is **"Reduce file size while optimizing for maximal PDF quality."**, which matches KissThePDF's tool subtitle word for word.

---

## PHASE 0: Content identity

- **What the page is built to do:** get someone who needs a smaller PDF to drop a file into the tool right away, and work as the hub for long-tail "compress PDF to N KB" pages.
- **Type:** transactional tool landing page. Its how-to/FAQ layer is meant for search engines, and its child pages are programmatic (the "how-to" and "programmatic page" lenses both apply).
- **Journey stage:** most-aware, solution-aware. The user knows exactly what they want.
- **Intent:** transactional ("do it now"), with a light informational tail ("will it blur", "how small", "is it safe").
- **What success looks like:** a top-10 ranking for "compress pdf" and its free/online/no-upload variants, a high share of visitors who run the tool, and repeat use.
- **Mismatch:** the page's one real differentiator (local, no-upload processing with a target-size mode, plus an honest "your original comes back if it can't be shrunk" fallback) is only in the client-rendered UI. The indexable copy is a generic, partly inaccurate marketing paragraph hidden in a closed drawer. It *claims* expert compression and is *structured* as boilerplate.

**Content-type lens (programmatic/how-to):** the template is reused for about 480 tools (the drawer, the 3-step HowTo and the 5-question FAQ). The red flags for this type are "obviously templated text", "generic steps that could apply to anything" and "answer buried". All three apply here, and the answer is literally behind a button.

## PHASE 1: Competitive and semantic landscape

### 1A: Competitors

**Adobe.** Does better: a concrete worked example (10 MB → under 2 MB), an honest "text-heavy files compress less", explicit limits (2 GB), says what is preserved (hyperlinks, form fields, signatures), says what happens to password-protected files, and covers colour spaces (RGB/CMYK/grayscale). Gap to exploit: its privacy answer is "use our desktop app". The online tool uploads to Adobe's servers. KissThePDF's no-upload processing beats it directly.

**Smallpdf.** Does better: social proof (533k votes), security certifications, a FAQ written around real use cases (resume, poster, scanned PDF), and a tutorial hub linked from the tool page (100 KB, 1 MB, chosen size). Gap: Moderate and Strong compression are **Pro (paid)**, files are uploaded, and usage limits apply. KissThePDF gives all modes plus target size free and without uploading, but never says so against this baseline.

**Sejda.** Does better: technical transparency. It names exact JPEG quality (65%), default PPI (72), the PPI options, grayscale conversion, unused-font removal and a "skip small images" mode. That is the expert entity and value layer KissThePDF is missing. Gap: free tier limits (3 tasks/hour, 200 pages or 100 MB per the search result), uploads with deletion after 2 hours, and its copy is not organised as a how-to/FAQ.

### 1B: Semantic network

- **Core entities:** PDF, file size (KB/MB), JPEG/DCT images, image resolution (PPI/DPI), downsampling, JPEG quality, lossy vs lossless compression, object streams, embedded fonts and font subsetting, metadata, scanned PDF vs text/vector PDF, grayscale, email attachment limits, upload portal limits, browser/client-side processing, compression levels/presets.
- **Attributes and values the page should state (EAV):** [Balanced] [JPEG quality] [0.85, original resolution]; [Smaller] [image resolution] [~150 dpi, quality 0.70]; [Target size] [fallback ladder] [150 → 120 → 96 dpi, quality down to 0.45]; [Best quality] [images] [not re-encoded, structure only]; [text/vector content] [effect] [unchanged]; [already-optimised PDF] [result] [original returned]; [processing location] [value] [this browser, 0 bytes uploaded].
- **Predicates competitors use:** re-encode, downsample, optimise, flatten (Adobe), remove unused fonts (Sejda), convert to grayscale (Sejda), skip small images (Sejda), delete after N hours. KissThePDF uses "utilizes", "strip", "optimize", "delivers", "achieve", which are generic marketing verbs.
- **Follow-up questions an expert would answer:** Why didn't my PDF shrink? (text-only or already optimised.) Why is a scanned PDF still big? (Non-JPEG image encodings are left untouched.) How do I get under a portal's 100 KB limit when the file won't go that low? (Split pages, grayscale, lower DPI.) Does compressing break form fields, links or signatures? What about password-protected PDFs?
- **Nodes competitors have that this page lacks:** PPI/DPI values (Sejda, Adobe), grayscale (Sejda, Adobe), what is preserved (Adobe), password-protected files (Adobe), a worked size example (Adobe), use-case FAQs for resumes and scans (Smallpdf), a tutorial cluster linked from the tool (Smallpdf; KissThePDF has target-size *tools* but no explanatory content).

### 1C: Intent alignment

The SERP is dominated by tool pages with a few hundred to about 1,300 words of support copy below the tool. KissThePDF's format matches. The opportunity is not a different format. It is (a) making the support copy visible and accurate, and (b) owning the "no upload / private" and "exact target size" angles that the paid incumbents gate or don't offer.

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

### Dimension 1: Information gain and originality (3/10)

**Works**
- The product itself is different: local processing, a target-size mode, and returning the original file when compression would make it bigger. None of the three paid or upload-based leaders offer all of that for free.
- The 8 target-size child pages (20 KB to 2 MB) are a real asset that Adobe and Sejda don't have as tools.

**Doesn't work**
- The tool subtitle in the server HTML, "Reduce file size while optimizing for maximal PDF quality.", is **word for word iLovePDF's H2** (it comes from `src/config/tools.ts:1848`). That is duplicated copy on the most prominent line of the page.
- The intro paragraph (drawer, "About Compress PDF") is generic: "advanced browser-based stream optimization", "delivers fast, balanced optimization", "Achieve optimal document compression". Nothing in it is specific to this tool except "runs locally".
- No worked example, no measured result, no screenshot of a before/after size. Adobe has "10 MB → under 2 MB" and Sejda has exact values. This page has an unsourced "30% to 80%".

**Recommendations**
- Publish *your own* measured benchmark. Run 5 real files (a scanned 20-page JPEG PDF, a phone-photo PDF, a text-only contract, a slide-deck export, a form) through each mode and put the before/after KB in a small table. No competitor shows per-mode results on the tool page. That is the information gain.
- Turn the UI notice ("Compression here works on the file's structure and its JPEG photos. PDFs that are mostly text… may not shrink — … you'll get your original file back") into indexable copy. Honest limits are rare on this SERP, and they are exactly what users who pogo-stick from Smallpdf want to know.
- Replace the iLovePDF-identical subtitle (see Rewritten elements).

### Dimension 2: Semantic depth and topical completeness (4/10)

**Works**
- It mentions object streams, vector fonts, email limits and portal thresholds (100/200/500 KB), and its internal links cover the size spectrum.

**Doesn't work**
- Quick checks from the semantic checklist: fewer than 5 domain-specific predicates in the body ("optimize", "strip", "compress", "shrink" are generic). Specific values in the copy: about 4 (30–80%, 100/200/500 KB), and two of them are not backed up. That caps the score at about 5. The topic-level gaps below pull it to 4.
- There is no mention of image resolution/DPI, JPEG quality, downsampling, grayscale, scanned vs text PDFs, what is preserved (links, forms, bookmarks) or password-protected files. Sejda and Adobe both cover several of these.
- The compression levels named in the HowTo ("Recommended, Maximum Compression, or Low Compression") don't match the real UI or the meta description ("Best quality, Balanced, Smaller, target size"). The page contradicts itself about its own entities.

**Recommendations**
- Add a short "What each setting does" block with real values from the code: Best quality = structure only, images untouched; Balanced = JPEG photos re-encoded at quality 0.85, full resolution; Smaller = quality 0.70, about 150 dpi; Target size = steps down to 120 and then 96 dpi (quality 0.55 → 0.45) until the file fits, and stops before it becomes unreadable.
- Add "Why didn't my PDF get smaller?" and "Why is my scanned PDF still large?" answers. The engine only re-encodes JPEG streams, so scans saved as CCITT, JBIG2 or Flate images won't shrink, and the page should say so.

### Dimension 3: E-E-A-T signals (3/10)

**Experience:** absent. No first-hand test results, no screenshots, no "we compressed X and got Y".

**Expertise:** weak, and some of it is wrong. Checked against `src/features/pdf/engine/operations/compress.ts`:
- **Factual error:** "KissThePDF utilizes … font deduplication, and WebAssembly compression algorithms to strip redundant metadata". The engine is pdf-lib (pure JS): it re-saves with `useObjectStreams: true` and re-encodes JPEGs through canvas. There is no WebAssembly, no font deduplication and no metadata stripping in this operation.
- **Overclaim:** "Will compressing my PDF blur the text or reduce readability? **No.**" Text and vectors are untouched, which is true. But "Smaller" downsamples photos to about 150 dpi, and target-size goes down to about 96 dpi at JPEG quality 0.45, so images inside the PDF *do* lose quality. Scanned text pages that are JPEGs can become less readable.
- **Overclaim:** "Is there a limit on the input PDF size? **No.**" Browser memory sets a practical limit, especially on mobile. "No hard limit; very large files depend on your device's memory" is the accurate answer.
- **Unsupported number:** "reductions often range from 30% to 80%" has no source or test behind it, and the tool's own UI warns that many PDFs may not shrink at all.
- **Contradiction:** HowTo step 1 is titled "Upload PDF Document" on a page whose whole pitch is "no upload".

**Authoritativeness:** a young domain, no named author on the page, and Organization `sameAs` points to personal social profiles rather than a brand presence. It sits in a large tool cluster, which helps topical breadth, but the BreadcrumbList and the H1 eyebrow put Compress PDF under **"Reading"**, which weakens the cluster signal. Every competitor files compression under Optimize or Compress.

**Trust:** the privacy claim is strong and checkable (a technical user can confirm it in DevTools). That is the page's best trust asset, and it is never offered as proof. There is no "last updated" date.

**Recommendations:** fix the four claims above before anything else. Add a one-line "How we know: open your browser's Network tab — no request carries your file." Add a "Tested on [date]" benchmark table. Move the tool into a "Optimize" or "Compress" category, or rename "Reading".

### Dimension 4: Structure, readability and time-to-value (5/10)

**Works**
- For a user, value comes immediately: the tool is the page. The H1 contains the keyword. The order (About > How-to > FAQ > size links > related tools) makes sense.

**Doesn't work**
- All of the explanatory content sits in a closed, `inert`, off-screen drawer (`translate-x-full`). Google can still index content that needs a click to reveal, but content that is collapsed or hidden by default is generally treated as less prominent. Here 100% of the copy is hidden behind a button that is **icon-only on mobile** (the "About this tool & FAQ" label is `hidden sm:inline`), and Google indexes the mobile version.
- "About Compress PDF" appears twice in a row (the drawer header `<p>` and the H2).
- The intro is a single block of about 180 words with stacked adjectives ("advanced", "optimal", "crisp", "strict", "significantly").
- The H1 eyebrow reads "Read", which is confusing on a compression tool.
- Language: "KissThePDF utilizes" (say "uses"); "Achieve optimal document compression while preserving…" (filler); "delivers fast, balanced optimization" (empty). There are no spelling errors. "optimizing" and "optimised" are mixed across the page (the UI notice uses British "optimised" while the SEO copy uses American spelling).

**Recommendations**
- Render a 60–100 word "What this does / what it won't do" summary in normal page flow under the tool, visible by default. Keep the drawer for the long FAQ.
- Split the intro into three short paragraphs: what it does, what each mode does, privacy.

### Dimension 5: Technical on-page SEO (6/10)

Ordered by the POP groups (A, then B, C, D).

**Group A**
- Title (49 chars) includes "Compress PDF" and gives a reason to click ("Free – No Upload"). Good. Against competitors, it is the only one leading with privacy. It could add the target-size hook (see rewrite).
- H1 "Compress PDF Files to a Smaller Size" contains the keyword. Good, but "to a Smaller Size" is redundant.
- URL `/compress-pdf`: clean, exact match.
- Body: thin and hidden (see D4). This is the Group A weakness.

**Group B**
- The H2s are template labels ("About Compress PDF", "Frequently Asked Questions"). None uses a keyword variant such as "reduce PDF file size" or "compress PDF without losing quality".
- Internal anchors to the 8 size pages and 6 related tools are descriptive. Good. Not verifiable: whether the 8 child pages link *back* with "compress PDF" anchors (the 100 KB page was checked only for its title and H1).
- **Housekeeping risk:** the sidebar still links to `/guides`, which returns 200 on production. In the local working tree, `src/app/(app)/guides/` is deleted but not yet deployed, so after the next deploy this sitewide link will point at a 404 unless it is removed. (The latest commit says the guides footer link was removed; the sidebar one is still in production HTML.)

**Group C**
- No images in the server HTML, so alt text is not applicable. Bold and italic: none.

**Group D**
- Meta description is 149 chars, over the 140 target. It is good CTR copy, but its levels ("Best quality, Balanced, Smaller") contradict the HowTo schema ("Recommended, Maximum Compression, Low Compression").
- Schema: SoftwareApplication/WebApplication with a free Offer is appropriate. HowTo and FAQPage rich results are retired (HowTo in Sep 2023, FAQ in May 2026), so they give no SERP feature. They only help if they are accurate, and right now the HowTo misnames the levels and says "Upload". BreadcrumbList says "Reading". There is no `aggregateRating` (correct, since there are no real reviews; don't fake one) and no `dateModified`.
- Featured snippet and AI Overview readiness: low. No crisp definition paragraph, no settings table, and the copy that does exist is hidden.

### Dimension 6: Engagement, distribution and discoverability (4/10)

- **Discover:** not applicable for a tool page.
- **Social:** OG and Twitter tags are present, but og:image is the sitewide `/og.png`, the same card for about 480 tools. og:type is `website`. Image content and visuals were not verifiable beyond the 200 response.
- **Behavioural:** the in-tool before/after size comparison and the "original returned if bigger" fallback are good dwell and satisfaction signals. Mobile rendering is not verifiable from fetch. On mobile the info button is icon-only, so few users will find the FAQ.
- **Recommendations:** create a per-tool OG image ("Compress PDF · no upload · target size") from the existing design system. Add a "share result" or "compress another" next step after download. Note that a user who hits "this PDF is already efficiently encoded" gets no next step today. Link to Split PDF or a grayscale option there.

### Dimension 7: Conversion and business impact (6/10)

The conversion is running the tool (and, secondarily, coming back or the Buy Me a Coffee link).
- **Works:** the value proposition ("Runs in this browser · nothing uploaded") is in the server HTML near the tool. No sign-up, no paywall on modes (unlike Smallpdf Pro). Friction is minimal.
- **Doesn't work:** no social proof at all. Competitors show 292k–533k ratings. Not verifiable: the exact rendered above-the-fold layout, since the tool UI is client-rendered. The free-vs-paywalled advantage over Smallpdf, Sejda and Adobe is never stated.
- **Recommendations:** add a comparison line under the tool, e.g. "All modes free · no hourly limit · nothing leaves your device" (only claims that are true and checkable). Once there is real usage data, a plain counter ("N PDFs compressed this month, all on-device") works as honest social proof.

---

## SEMANTIC GAP ANALYSIS (content brief)

Add these, in this order:
1. **Settings explained with values** (missing; Sejda and Adobe have it): JPEG quality, dpi/PPI per mode, what "target size" steps through.
2. **What compression keeps intact** (missing; Adobe has it): text, vector graphics, links, form fields, bookmarks. Verify each against the engine before claiming it.
3. **When a PDF won't shrink** (missing everywhere on the SERP, so it is pure information gain): text-only PDFs, already-optimised files, non-JPEG scans. The original is returned.
4. **Scanned PDF guidance** (Smallpdf has a FAQ): why scans are big, what to do when the result is still over a portal limit (grayscale, split, lower dpi).
5. **Use-case FAQs in real search language** (Smallpdf): "compress PDF for email", "resume PDF too large", "government/exam portal under 200 KB". Link each to the matching target-size page.
6. **Password-protected/encrypted PDFs** (Adobe): the engine loads with `ignoreEncryption: true`. Say what actually happens to them.
7. **Expert predicates to use:** re-encode, downsample, recompress, subset, flatten, convert to grayscale, preserve.
8. **Privacy proof** (no competitor can match it): how to verify there is no upload (Network tab, works offline after load if that is true).

---

## TOP 5 QUICK WINS

1. **Replace the copied subtitle.** Change "Reduce file size while optimizing for maximal PDF quality." (identical to iLovePDF's H2) to **"Make a PDF smaller in your browser — pick a quality level or an exact target size."**
2. **Fix the false technical claims in the intro.** Remove "font deduplication, and WebAssembly compression algorithms to strip redundant metadata" and say what it really does: "re-saves the PDF with compressed object streams and re-encodes JPEG photos at the quality and resolution you choose."
3. **Correct the two FAQ overclaims.** "Will compressing blur text?" becomes "Text and vector graphics stay exactly as sharp. Photos are re-encoded: Balanced keeps full resolution, Smaller drops to about 150 dpi." "Is there a size limit?" becomes "No fixed limit. Very large files depend on your device's memory, especially on phones."
4. **Make the HowTo match reality.** Rename step 1 from "Upload PDF Document" to "Open your PDF", and change the levels to "Best quality, Balanced, Smaller, or Target size". Update both the visible steps and the HowTo JSON-LD.
5. **Fix the breadcrumb and eyebrow category.** Change "Reading" to "Optimize" (or "Compress") in the BreadcrumbList and the H1 eyebrow. Also remove the sidebar `/guides` link before the pending deletion deploys.

## TOP 5 STRATEGIC IMPROVEMENTS

1. **Move core copy out of the hidden drawer.** Render a visible-by-default 150–300 word section under the tool (mode table + "when it won't shrink" + privacy proof) across the tool template. This fixes Group A body content for all ~480 pages at once.
2. **Publish a first-party benchmark.** A table of 5 real document types × 4 modes with before/after KB, dated. That gives information gain, Experience signals, a citable number for AI Overviews, and a reason for others to link to the page.
3. **Build the compress cluster as content, not just tools.** Give each target-size page unique, data-led copy (which portals use that limit, what dpi is typically needed to hit it). Link back to /compress-pdf with "compress PDF" anchors. Smallpdf's tutorial hub is the model.
4. **Own the privacy angle with proof.** A short "How to verify nothing is uploaded" explainer (DevTools Network tab, an offline test) linked from every tool. Upload-based competitors can't copy it, and it turns the young domain's trust gap into a strength.
5. **Close the engine's scanned-PDF gap, or document it.** The engine only recompresses JPEG (DCT) streams. Scanned PDFs, a core "compress pdf for portal" use case, often use other encodings and won't shrink. Either extend the engine (re-encode Flate/JBIG2 images, add grayscale) or say clearly what it doesn't handle. Then re-score D1/D2: product depth is content depth on a tool SERP.

---

## REWRITTEN ELEMENTS

**Title tag**
- Current: `Compress PDF Online Free – No Upload | KissThePDF` (49 chars)
- Proposed: `Compress PDF to Any Size – Free, No Upload | KissThePDF` (**55 chars**)
- Why: it keeps the keyword and the privacy hook, and adds the target-size benefit that Adobe and Sejda lack and Smallpdf paywalls.

**Meta description**
- Current (149 chars, levels contradict the schema): see Step 1.
- Proposed: `Compress a PDF to 100 KB, 200 KB or any size, right in your browser. Photos shrink, text stays sharp. No upload, no sign-up.` (**124 chars**)

**H1**
- Current: `Compress PDF Files to a Smaller Size`
- Proposed: `Compress PDF – Reduce File Size Without Uploading` (**49 chars**)

**Tool subtitle (replaces the line copied from iLovePDF)**
- `Make a PDF smaller in your browser — pick a quality level or an exact target size.` (82 chars)

**Opening paragraph (visible, replaces the drawer intro)**
> Compress PDF makes a PDF smaller without sending it anywhere: the file is processed in this browser tab. Choose **Best quality** (tidies the file's structure, leaves images alone), **Balanced** (re-encodes JPEG photos at high quality, full resolution), **Smaller** (photos at about 150 dpi), or type a **target size** such as 200 KB and it steps image quality down until the file fits. Text and vector graphics are never touched, so they stay sharp. If your PDF is mostly text or already optimised it may not shrink, and in that case you get your original back, never a bigger file.

(About 100 words. Every claim matches `compress.ts` and the UI notice. Check the wording against the live UI labels before shipping.)

**Sections with factual errors, corrected**
- Intro sentence: "KissThePDF utilizes advanced browser-based stream optimization, font deduplication, and WebAssembly compression algorithms to strip redundant metadata and optimize uncompressed object streams." becomes "KissThePDF re-saves your PDF with compressed object streams and re-encodes its JPEG photos at the quality you choose."
- FAQ "How much can this tool reduce my PDF file size?": replace "often range from 30% to 80%" with "Photo-heavy PDFs usually shrink the most; text-only PDFs may barely change. The tool shows the before and after size before you download." (Or put in measured numbers once the benchmark exists.)
- FAQ "Will compressing my PDF blur the text?": see Quick win 3.
- FAQ "Is there a limit on the input PDF size?": see Quick win 3.
- HowTo step 1 "Upload PDF Document" becomes "Open your PDF". HowTo step 2 levels become "Best quality, Balanced, Smaller, or Target size".
- FAQ "Can I compress a PDF to meet portal upload limits?": add "Use Target size. If a scan can't reach the limit, try splitting it or converting it to grayscale first," and link /compress-pdf-to-100kb and /compress-pdf-to-200kb.

---

## Quality gate

- Competitors fetched and read: Smallpdf and Sejda in full (raw HTML), Adobe via WebFetch (raw head not verifiable, 403 to curl). iLovePDF was checked as an extra. Google positions are not verifiable (search API, not a live Google SERP).
- At least 3 semantic gaps: 8 listed.
- Non-obvious findings: the subtitle copied from iLovePDF, the WebAssembly and font-deduplication claims that don't match the code, the "Reading" category, all copy sitting in an inert drawer whose button is icon-only on mobile, the engine's JPEG-only limit for scans, and the `/guides` link that will break.
- Specific rewrites with character counts: provided.

### Sources
- [Adobe Acrobat – Compress PDF](https://www.adobe.com/acrobat/online/compress-pdf.html)
- [Smallpdf – Compress PDF](https://smallpdf.com/compress-pdf)
- [Sejda – Compress PDF](https://www.sejda.com/compress-pdf)
- [iLovePDF – Compress PDF](https://www.ilovepdf.com/compress_pdf)
- Other SERP results seen (not read): [PDFgear](https://www.pdfgear.com/compress-pdf/), [Xodo](https://xodo.com/compress-pdf), [Foxit](https://www.foxit.com/compress-pdf/), [PDF2Go](https://www.pdf2go.com/compress-pdf), [PDFResizer](https://pdfresizer.com/optimize), [apitemplate.io](https://apitemplate.io/pdf-tools/compress-pdf-online-for-free/), [freepdfconvert](https://www.freepdfconvert.com/compress-pdf), [pdfFiller](https://compress-pdf.pdffiller.com/)
