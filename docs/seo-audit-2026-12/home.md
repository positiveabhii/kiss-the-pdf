# Page Audit: https://www.kissthepdf.space/

Audit date: 2026-12-04. Method: SuperSEO `page-audit` skill, run as written.

**What I could and could not verify**
- The page was fetched as raw HTML with curl (HTTP 200, `x-matched-path: /`, 513 KB). I checked it was the real page, not a bot challenge. Title, meta, canonical, hreflang, robots, OG/Twitter tags and all JSON-LD come from that source.
- The JSON-LD is server-rendered: 4 blocks. Anything injected later by JavaScript would not show up here.
- Search: my search tool is a US web search, not a literal google.com SERP. Read result positions as indicative.
- Competitor #2 in the SERP (Fast Company, "free Adobe Acrobat PDF online alternative") returned **HTTP 403 to both WebFetch and curl. Its content is not verifiable** and I have not inferred it. I audited against the next readable results instead.
- Not verifiable from the fetch: mobile rendering, Core Web Vitals, real-user dwell time, and whether Google has indexed the homepage. That needs GSC.

---

## Step 1: Page facts (from raw HTML)

| Element | Value |
|---|---|
| Title tag | `KissThePDF (KissPDF) – Free PDF & Online Tools, No Upload` (57 chars) |
| Meta description | `Free PDF tools plus invoices, fonts, JSON, QR codes and calculators, all in your browser. Merge, compress and sign PDFs with no upload and no sign-up.` (150 chars) |
| Meta keywords | present (ignored by Google) |
| Meta robots / googlebot | `index, follow` / `max-image-preview:large, max-snippet:-1` |
| Canonical | `https://www.kissthepdf.space` (apex 308-redirects to www) |
| hreflang | en, hi (`/hi`), pt-BR (`/pt`), x-default |
| OG / Twitter | Complete. `og.png` is 1200x630 and verified (bold "EVERY PDF TOOL. RIGHT IN YOUR BROWSER." card with a "399 FREE TOOLS" badge) |
| H1 | `What will you make today?` |
| H2s | Start here · Popular right now**See all** (link text sits inside the H2) · Made for your job. · The PDF toolkit · 16 categories · Your files. Your device. Nowhere else. · Straight answers. |
| H3s | 6 persona blocks (Students, Freelancers & small business, Developers, Designers & creators, Privacy & security, Everyday) · 3 how-it-works steps · 5 footer column headings (headings used for styling) |
| Main-content words | ~1,580 (H1 to footer), plus ~130 in the footer |
| Links | 205 anchors, 102 unique. Internal: ~98 (tools, 16 category hubs, compare pages, guides, privacy, security). External: Buy Me a Coffee, LinkedIn, Instagram, GitHub. No outbound citations |
| Images | No `<img>` tags. All visuals are inline SVG (192 `<svg>`) |
| JSON-LD | `WebSite` (+SearchAction → `/tools?q=`), `Organization` (logo, sameAs: personal LinkedIn/Instagram/GitHub), `SoftwareApplication`+`WebApplication` (price 0, no rating), `FAQPage` (10 Q&As mirroring the visible FAQ) |
| Author / date | `meta author="Abhi"`. No visible byline, no About page link, no last-updated date |
| robots.txt / sitemap | Open to all crawlers, AI bots included. Sitemap has 882 `<loc>` entries |

Link checks: `/guides` 200, the compare pages 200, `/blog` 308 → `/` (removed), `/#how-it-works` is an anchor and resolves.

## Step 2: Primary keyword

**Primary keyword: "free PDF tools"**, with the modifier cluster "online / no upload / in browser". The title leads with "Free PDF & Online Tools, No Upload", the meta opens with "Free PDF tools", and the OG card, the "PDF toolkit" H2 and the brand name are all PDF-first. The H1 targets nothing at all. The brand query ("kissthepdf") is the secondary navigational target.

## Step 3: SERP research

Query "free pdf tools", as observed:
1. adobe.com/acrobat/resources/free-pdf-tools.html: **read**
2. fastcompany.com/91225390/free-adobe-acrobat-pdf-online-alternative: **403, not verifiable**
3. pcworld.com/article/3232513/mypdftools-review.html: **read**
4. adobe.com/uk best-free-pdf-editor, 5–6. wps.com "Top 5 Free PDF Tools" 2025/2026 (**2026 version read**), then pcworld best free editors, pdfill, a CleverPDF Chrome extension, tomsguide, **smallpdf.com (read)**, **tools.pdf24.org (read)**.

Query "free online pdf tools no upload": Cornell's hosted BentoPDF instance, Fast Company, dev.to listicles, Peerlist, MyPDFTools. **bentopdf.com read**, as the closest direct competitor because it shares the no-upload positioning.

Brand checks:
- `kissthepdf` and `"kissthepdf.space"`: **the domain itself did not appear in either result set**. What did appear: a Peerlist listing titled "kissthepdf free opensource pdf toolkit" (body 403, title only) and AlternativeTo's **"KissPDF (Keep It Secure Speedy)"**, a different, proprietary browser PDF tool at **kisspdf.net** (read).
- Treat this as a strong signal to check brand-query indexing in GSC. It is not proof of non-indexing, because this is not Google.

---

## PHASE 0: Content Identity

- **What it is engineered to do:** route a visitor to one tool within seconds and build return use (recents, favorites, a universal drop zone). Secondarily, act as the hub that passes internal link equity to ~400 tool pages.
- **Type:** homepage / tool-hub landing page. In the audit-type table this is closest to a **category page** (grid plus editorial) with **pillar/hub** duties.
- **Journey stage:** solution-aware to product-aware ("I need to compress a PDF, which free tool?").
- **Intent:** the head term "free pdf tools" has **mixed** intent: transactional tool hubs (Adobe, Smallpdf, PDF24) next to commercial-investigation reviews and listicles (PCWorld, WPS, Fast Company). Brand queries are navigational.
- **Success:** brand-SERP ownership, a top-10 position for "free pdf tools" / "pdf tools no upload", and clicks to tools per session.
- **Claim vs structure mismatch:** the title, meta and OG card promise **PDF tools**. The H1 ("What will you make today?") and the first screen promise a general maker suite ("PDFs, invoices, fonts, code and data"). The body spends about 60% of its words on non-PDF personas. The page is structured as an "everything toolbox" but titled as a PDF toolkit, so the strongest Group A element (the H1) carries neither identity.

Type-specific red flags (category/hub lens): the editorial exists and is good. But the hub has 16 categories, and the PDF categories are split across 8 of them with labels that differ between sidebar and body ("Organization" vs "Organize PDFs", "Reading" vs "Read & compress", "Enhancement" vs "Enhance"). Faceted crawl bloat: not tested.

## PHASE 1: Competitive & Semantic Landscape

### 1A. Competitors

| | Adobe free-pdf-tools (#1) | PCWorld MyPDFTools review (#3) | WPS "Top 5 Free PDF Tools" (2026) | PDF24 home | Smallpdf home | BentoPDF home (no-upload peer) |
|---|---|---|---|---|---|---|
| Format | Tool directory, ~50 cards in 5 H3 groups | Hands-on single review | Ranked listicle + FAQ | Tool hub + 9 feature H3s | Tool hub + pricing + trust | Tool hub (~118) + privacy section + testimonials + FAQ |
| Length | ~400–500 body words | ~1,000 | ~2,000 | ~700–800 | ~450 body | ~2,500–3,000 |
| Angle | "From the inventor of the PDF format" | Tests every tool, flags **who runs the site** as a trust problem | "Where does each free tier stop?" (counters vs watermarks vs paywalled steps) | "100% free, no limits, ad-supported", online + offline desktop | "Over a billion users", ISO 27001 | "The PDF toolkit built for privacy", open source, works offline |
| E-E-A-T | Brand authority only, no author or date | Named author, dated Sep 16 2026, test files, specific failures | Named author, "checked December 2026", but self-serving (#2 is WPS) | Named company (geek software GmbH) and developer, legal pages | User count, G2/Capterra/Trustpilot, ISO/IEC 27001, Swiss AG | 12 named testimonials (Reddit/GitHub/Trustpilot), public GitHub, third-party coverage (itsfoss.com) |
| What they do better | Office conversions (Word/Excel/PPT/HEIC → PDF) shown as first-class; AI tools grouped | Proves claims with test results; operator transparency as a ranking-worthy topic | Quantified limits per tool; explicit "who is this for" | Named legal entity, explicit data-deletion window | Social proof and certifications at scale | Social proof plus an inspectable codebase behind the privacy claim |
| Gap KissThePDF can exploit | Adobe has no privacy or file-handling statement at all | PCWorld's #1 complaint ("limited information about who runs the service") is exactly KissThePDF's weakness, and fixable | WPS's FAQ "do these tools upload files?" says yes for every listed tool. KissThePDF is the "no" answer | PDF24 uploads (deleted within 1h); local processing only in its desktop app | Smallpdf uploads; TLS in transit only | Bento's homepage does not tell users how to verify. KissThePDF already has the "open your Network tab" proof line |

**The #1 thing competitors do better:** they prove **who** is behind the tool and **that** others trust it (a named company, user counts, reviews, third-party coverage). KissThePDF has none of this on the page.

**The #1 exploitable gap:** none of the read competitors gives users a **reproducible way to verify** the privacy claim, together with **published numbers** (tested file sizes and page counts, speeds on a mid-range phone). KissThePDF already has the verification line; it is buried in one sentence.

### 1B. Semantic context (per `semantic-entity-checklist.md`)

- **Entities present:** pdf.js, pdf-lib, qpdf, WebAssembly, Web Crypto, OCR, redaction ("not just cover them"), GSTIN, HSN/SAC, CGST/SGST/IGST, UPI, SIL Open Font License, Apache 2.0, NEET/JEE Main/CUET/GATE/IBPS/RRB/RPSC, masked Aadhaar, SHA-256, JWT, EXIF, Google Analytics, BYO API key.
- **Entities competitors have that the page lacks:**
  - AES-256 / 128-bit encryption strength (PCWorld tests it on Protect PDF)
  - Word/Excel/PowerPoint/HEIC → PDF as named conversions (Adobe, Smallpdf)
  - Digital signature vs visible signature stamp (PCWorld)
  - Explicit page and file-size limits as numbers (WPS: Sejda 50 pages/50 MB, 3 tasks/hour; Smallpdf ~2 free downloads/day)
  - Watermark (WPS, BentoPDF)
  - Offline / airplane-mode test (BentoPDF, dev.to)
  - GDPR (BentoPDF, Smallpdf)
  - Named operator and legal entity (PDF24, Smallpdf)
  - Open-source code (BentoPDF)
- **Predicates:** strong and domain-specific. Merge, split, compress, redact, flatten (implied), encrypt, decode, validate, extract, OCR, reorder, sign. Count ≥10.
- **EAV density:** moderate. Values present: "under 100 KB", "25-minute", "SHA-256", "4.2 MB → 980 KB −77%" (a demo graphic, not a measured claim), "399 tools", "111 PDF tools", category counts. Missing values: max tested file size, per-tool speed, OCR languages, encryption strength, supported browser versions.
- **Expert follow-ups not answered:**
  - What happens with a 300-page scan on a phone?
  - Does redaction remove the text layer?
  - Is Protect PDF AES-256?
  - Does PDF to Word keep tables?
  - How do I verify nothing uploads if I'm not a developer?

### 1C. Intent alignment

Mixed SERP. A homepage cannot become the review or listicle, so the right play is the **transactional hub** format (matching Adobe, PDF24 and Smallpdf) **plus one comparison/proof block** that steals the listicles' job: "what free means here" against counters, watermarks and paywalls, which is WPS's framework. The current format matches the hub intent but under-serves the comparison half.

---

## PHASE 3: Output

### CONTENT IDENTITY

A fast, well-built tool hub whose first screen gets a user to a tool in about 25 words. It also has a genuinely differentiated privacy architecture and explains it in plain language. Its identity is split: the title, meta and OG card say "free PDF tools", while the H1 and most of the body say "a general maker toolbox". The H1, the strongest on-page signal after the title, targets no query at all.

### COMPETITIVE POSITION

On product claims, KissThePDF beats every competitor I read on privacy. Adobe, PDF24 (online), Smallpdf and MyPDFTools all upload files. It also beats them on catalogue breadth (399 tools vs 24–118). On proof of trust it is last:
- There is no named operator on the page.
- There is no social proof or third-party review.
- An outdated Peerlist listing calls it "open source".
- The "KissPDF" alias in its own title collides with an unrelated product at kisspdf.net.

The brand and domain queries did not surface the site in my search tool. Fix identity and trust first; on-page copy second.

### SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 6/10 | 🟡 |
| 2. Semantic Depth & Topical Completeness | 6/10 | 🟡 |
| 3. E-E-A-T Signals | 4/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 7/10 | 🟢 |
| 5. Technical On-Page SEO | 6/10 | 🔴 (Group A: H1 and title) |
| 6. Engagement, Distribution & Discoverability | 6/10 | 🟡 |
| 7. Conversion & Business Impact | 7/10 | 🟡 |
| **TOTAL** | **42/70** | |

---

### DETAILED FINDINGS PER DIMENSION

#### 1. Information Gain & Originality: 6/10

**Works**
- "How it works" names the actual engine: "pdf.js, pdf-lib, qpdf in WebAssembly and the browser's own Web Crypto run on your processor". No competitor homepage I read names its stack.
- "Don't take our word for it: open your browser's Network tab while a tool runs. Your file never appears." This is a verifiable, quotable claim that none of Adobe, PDF24, Smallpdf or BentoPDF offers.
- The exam-form block ("NEET, JEE Main, CUET, GATE, IBPS, RRB, RPSC, scholarships, driving licence, masked Aadhaar. Each quotes the official spec and when it was last checked") is unique in this SERP.
- Task-phrased links ("Shrink a form upload to under 100 KB", "Decode a JWT locally") are original framing.

**Doesn't work**
- Nothing is measured. The "4.2 MB → 980 KB −77%" card is illustrative, not a stated test result.
- There are no original numbers a journalist or listicle writer could cite: largest PDF tested, time to merge 50 files on a mid-range Android, OCR languages.

**Recommendations**
- Add a 3-row **"Tested on real devices"** strip under "How it works". Example: "Merged 40 PDFs (212 MB) in 9 s on a 2022 MacBook Air · compressed a 38 MB scan to 3.1 MB on a Redmi Note 12 · OCR'd 30 pages in English and Hindi". Publish only what you actually measure.
- Turn the Network-tab line into a mini how-to with three numbered steps (open DevTools → Network → run Merge PDF, and see no POST request). Add a non-developer variant: "or switch on airplane mode after the page loads." This is the most linkable asset the site has.

#### 2. Semantic Depth & Topical Completeness: 6/10

**Works:** strong predicates and entities in the privacy, GST and fonts areas; the redaction nuance ("permanently remove … not just cover them"); FAQ answers with concrete limits ("practical limit is your device's memory").

**Doesn't work**
- The PDF semantic field is thinner than Adobe's directory. Office → PDF conversions (Word, Excel, PowerPoint, HEIC) are absent from the visible PDF toolkit section; only PDF→Word, PDF→JPG, JPG→PDF and PDF→TXT appear.
- There are no specifics on encryption strength, signature type (visible stamp vs certificate), OCR languages, or file and page ceilings, which are the attributes PCWorld and WPS score tools on.
- About 60% of the body (6 personas, Design/Developer/Data/Business categories) dilutes the "free PDF tools" topic on the one URL that targets it.

**Recommendations**
- In "The PDF toolkit" cards, add one EAV per tool:
  - Protect PDF: "AES-256"
  - Draw Signature: "visible signature, not a certificate-based digital signature"
  - OCR PDF: "languages: …"
  - Compress: "presets: …"
- Add a "What 'free' means here" row covering no counters, no watermark and no paywalled steps (the WPS three-mechanism framework) with explicit numbers: "0 tasks/hour limit · 0 watermarks · 0 MB server limit".

#### 3. E-E-A-T Signals: 4/10 (per `eeat-scoring-rubric-compact.md`)

- **Experience 3/10:** no first-person, dated observations, no screenshots of real output, no tested numbers. The 30-second heuristic counts 0 datable first-person observations.
- **Expertise 6/10:**
  - Good edge-case handling: the "Optional AI features are the one exception by design" answer, "Full offline support is not guaranteed for every tool", and "Confirm rates and rules … with the GST portal or your accountant".
  - Terminology is correct throughout.
- **Authoritativeness 3/10:**
  - The site is a large topical cluster (16 hubs, ~400 tools).
  - But the operator is invisible on the page: footer email, "Abhi" in a meta tag, and `Organization.sameAs` pointing at a personal Instagram.
  - There is no About page link and no third-party mention (the search tool found only Peerlist and an AlternativeTo listing for a *different* "KissPDF").
- **Trust 5/10:**
  - Positives: transparent about Google Analytics, a clear AI exception, no fabricated stats, Privacy and Security pages linked.
  - Problem: the copy "the **blog** covers invoices, fonts, privacy and honest comparisons" is stale, because `/blog` 308-redirects to `/`.
  - Problem: the "**KissPDF**" alias in the title, OG and all three schema `alternateName` arrays belongs on AlternativeTo to another proprietary tool at kisspdf.net. That is entity confusion on the trust dimension.
  - Problem: the off-site Peerlist title still says "free **opensource** pdf toolkit", which contradicts the closed-source status. Readers checking for a repo will find inconsistency.

**Recommendations**
1. Add a short "Who makes this" line near the FAQ, linking to `/contact` and an About page: "Built and maintained by Abhi Jain, an independent developer in India, since 2025." Use whatever is true.
2. Add `founder`/`Person` to the `Organization` schema and replace the personal Instagram in `sameAs` with brand profiles when they exist.
3. Drop "KissPDF" from the title and `alternateName`, keeping "Kiss The PDF".
4. Update the Peerlist and AlternativeTo listings to "free, closed-source".
5. Replace the blog sentence.

#### 4. Structure, Readability & Time-to-Value: 7/10

**Works**
- Value arrives within about 25 words: eyebrow "399 free tools · runs in your browser", the H1, a one-line subhead, then tool chips.
- Persona blocks use outcome-first anchors.
- Short paragraphs and active voice. The FAQ answers front-load "Yes." / "No."

**Doesn't work (exact locations)**
- H1 "What will you make today?" is non-descriptive. A reader skimming the headings learns nothing about PDFs or privacy.
- H2 "Popular right now**See all**": the "See all" link is nested inside the H2, so the heading text parses as "Popular right nowSee all".
- H2s "Made for your job." and "Straight answers." are clever but non-descriptive. "16 categories" describes a count, not a benefit.
- The footer uses H3s for "Popular tools / Beyond PDF / Learn / Compare / Project", which inflates the outline.
- Label inconsistency: the sidebar says "Organization, Pages, Reading, Enhancement" while the body says "Organize PDFs, Page tools, Read & compress, Enhance".
- The "Popular right now" card tags Compress PDF as "Read·Popular".
- Number inconsistency: "111 PDF tools", but the 8 PDF category counts sum to 131. The brief for this audit says "~480 tools" while the page, OG image and schema-adjacent copy say 399. Pick one source of truth.
- Copy: "Reduce file size while optimizing for maximal PDF quality" is clunky; suggested: "Shrink PDFs while keeping text sharp". "Combine multiple PDF files into one unified document" is redundant.
- Stale: "the blog covers …" (the blog has been removed).

#### 5. Technical On-Page SEO: 6/10 (per `pop-test-hierarchy.md`, fixes ordered Group A → D)

**Group A**
- **Title** (57 chars, under limit): it includes "Free PDF … Tools … No Upload", but spends 21 characters on "KissThePDF (KissPDF) –". "KissPDF" is a competitor's brand and adds nothing. Compared with the top 3 titles, it is the only one with a privacy hook, which is good, but it reads as a list of attributes rather than a reason to click.
- **H1:** contains no keyword. This is the biggest on-page miss. Every read competitor's H1 or hero states the category ("We make PDF easy", "The PDF Toolkit built for privacy", "PDF24 Tools").
- **Body:** strong and keyword-rich for PDF tasks.
- **URL:** root, fine.

**Group B**
- H2s lack topic terms (only "The PDF toolkit" carries one).
- Internal anchors are excellent and descriptive: 98 internal links with task-phrased anchors. This is the page's strongest technical asset.

**Group C**
- No `<img>`, so alt text does not apply. The inline SVGs were not checked for `aria-label` (only 1 `aria-label` in the HTML). This matters for accessibility, not ranking.

**Group D**
- Meta description is 150 chars, over the skill's 140-char target. It is also a feature list without a hook.
- Schema is broad and valid-looking:
  - `FAQPage` is fine as entity markup, but FAQ rich results were retired in May 2026, so don't expect a SERP feature.
  - `SoftwareApplication` without `aggregateRating`/`review` is not eligible for the software rich result. Do not add self-written ratings.
  - The `WebSite`/`SearchAction` description says "Free PDF tools…" while the page has broadened. Keep them consistent.
- Canonical, hreflang (en/hi/pt-BR/x-default), robots and sitemap are all correct.

**Featured snippets / AI Overviews:** the FAQ answers are citation-ready, 1–3 sentences with front-loaded facts. "How it works" is a numbered 3-step process. A comparison table (KissThePDF vs upload-based tools) is missing, and that is the block AI Overviews cite for "is X safe / does X upload" queries.

**Release risk (repo, not live):** the current uncommitted working tree deletes `/guides`, `/guides/[slug]`, and the iLovePDF, PDF24, Sejda, Smallpdf and Stirling-PDF alternative pages. The live homepage links to `/guides` 4 times and to all five of those compare pages in the footer. If that change deploys without updating the homepage links, the homepage will link to about 9 dead URLs. Remove the links in the same release, or redirect the removed URLs.

#### 6. Engagement, Distribution & Discoverability: 6/10

**Works**
- OG/Twitter tags are complete with a 1200x630 branded card that is legible at thumbnail size.
- The universal drop zone ("Drop a PDF … We'll show the tools that fit"), the ⌘K search, and Recent/Favorites build repeat use.
- The FAQ answers likely objections before the user leaves.

**Doesn't work**
- Nothing on the page is shareable as a stat or quote except the Network-tab line, which is buried mid-page.
- Google Discover does not apply to a homepage.
- There is no third-party distribution footprint. The search tool found only Peerlist and AlternativeTo (the latter for a different product), while BentoPDF has itsfoss coverage, dev.to listicles and Reddit testimonials.

**Recommendations**
- Lift "Open your browser's Network tab while a tool runs. Your file never appears." into a highlighted callout with a 10-second GIF or screenshot. It is the tweetable proof.
- Pitch the "verify-it-yourself" angle to the same outlets that cover BentoPDF (itsfoss, the dev.to "PDF tools that never upload" listicles). Each of those lists is a backlink and a brand-SERP result you currently lack.

#### 7. Conversion & Business Impact: 7/10

The conversion goal is a tool opened, plus a return visit.

**Works:** the value proposition is clear in 5 seconds ("Free, private and right in your browser"). There is zero friction: no account, no paywall, no watermark.

**Doesn't work**
- Choice overload above and around the fold: 4 hero nav links, 15 "Start here" chips, 6 "Popular" cards, a drop zone, then 6 persona blocks with 30 links. There is no single primary CTA.
- There is zero social proof near any decision point. Smallpdf shows "over a billion users" and review platforms; BentoPDF shows 12 named testimonials.
- "Buy me a coffee" appears 3 times, which is fine as a low-key revenue path.

**Recommendations**
- Make the drop zone the hero's primary action ("Drop a PDF to start") and cut "Start here" to 8 chips.
- Add one real proof line under the hero, using only verifiable data such as a GA-measured monthly count or real user quotes with permission. Don't fabricate.

---

### SEMANTIC GAP ANALYSIS (content brief)

Add to the homepage (short, as attributes on existing cards or one new block):
1. **Encryption specifics:** Protect PDF and Encrypt File algorithm and key length, e.g. AES-256 (PCWorld tests this).
2. **Signature type:** visible e-signature vs certificate-based digital signature (PCWorld).
3. **Office → PDF conversions:** Word/Excel/PowerPoint/HEIC to PDF, named in the PDF toolkit if the tools exist (Adobe, Smallpdf).
4. **"What free means" with numbers:** no counters, no watermarks, no paywalled steps, no server file-size cap (WPS framework, Sejda/Smallpdf limits).
5. **Verification methods:** DevTools Network tab plus airplane-mode test (BentoPDF/dev.to mention offline; nobody gives steps).
6. **Operator identity:** named maker, country, since-date, contact (PDF24 names its company and developer; PCWorld penalises its absence).
7. **Compliance framing:** "no files reach a server, so there is nothing to store under GDPR". State it as a fact, not a badge (BentoPDF, Smallpdf).
8. **OCR languages and device limits:** tested page count and file size on phone vs laptop.

Predicates to add where natural: flatten, verify, encrypt (AES-256), timestamp, inspect, rasterize (for redaction), batch.

---

### TOP 5 QUICK WINS

1. **H1 (Group A).** Change FROM `What will you make today?` TO `Free PDF tools that never upload your files` (43 chars). Keep "What will you make today?" as the eyebrow if desired. Every competitor's H1 names the category; yours names nothing.
2. **Title tag (Group A).** Change FROM `KissThePDF (KissPDF) – Free PDF & Online Tools, No Upload` (57) TO `Free PDF Tools That Never Upload Your Files | KissThePDF` (56). This removes the "KissPDF" collision with kisspdf.net, keeps the exact "Free PDF Tools" phrase, and states the single differentiator as a benefit, not a tag.
3. **Fix the H2 outline (Group B).**
   - Move "See all" out of the "Popular right now" H2.
   - Rename "Straight answers." → "Free PDF tools FAQ: privacy, limits and accounts".
   - Rename "16 categories" → "All 399 free tools by category".
   - Make the footer column titles non-heading elements.
4. **Remove stale and incorrect copy.**
   - Replace "the blog covers invoices, fonts, privacy and honest comparisons" (the blog 308s to `/`).
   - Fix "Read·Popular" on Compress PDF.
   - Reconcile "111 PDF tools" against the PDF category sum of 131.
   - Unify sidebar and body category labels.
5. **Meta description (Group D, CTR).** Change to the 126-char version below, and drop "KissPDF" from the OG title and all three `alternateName` arrays at the same time.

### TOP 5 STRATEGIC IMPROVEMENTS

1. **Ship a "Verify it yourself" proof block:** a 3-step DevTools guide, an airplane-mode alternative, a screenshot or GIF, plus a "Tested on real devices" table with measured numbers. This is the page's information-gain moat and a natural link magnet that no competitor offers.
2. **Fix the entity and trust layer:**
   - Add an About page with the named maker, linked from the homepage.
   - Add `Organization.founder` (Person).
   - Make `sameAs` brand-owned.
   - Correct the Peerlist ("opensource") and AlternativeTo listings.
   - Then check in GSC whether the brand query "kissthepdf" returns the homepage, since my search tool did not show it.
3. **Add a comparison table**, "KissThePDF vs upload-based PDF tools": columns for where files go, deletion policy, free limits, watermark, account. Use only claims verified from competitor pages (PDF24: deleted within 1 hour; Smallpdf: TLS in transit and ~2 free tasks/day per WPS). Link the row labels to the existing `/…-alternative` pages, once their deployment status is settled (see release risk).
4. **Rebalance PDF vs non-PDF on this URL.** Keep the homepage PDF-led to match the title, with the PDF toolkit above the personas. Give the non-PDF suite its own targeted hubs (`/tools/business`, `/tools/developer`, `/free-fonts`) so each gets an H1 and title for its own head term, rather than diluting "free PDF tools".
5. **Earn off-site mentions:** pitch the verify-it-yourself angle to the outlets and listicles already ranking for "pdf tools no upload" (itsfoss, dev.to authors, AlternativeTo under the correct name). Gather real, permissioned user quotes for a proof line. Without these, a young domain is unlikely to rank for a head term against Adobe, Smallpdf and PDF24.

### REWRITTEN ELEMENTS

- **Title tag (56 chars):** `Free PDF Tools That Never Upload Your Files | KissThePDF`
  - Alternative (57 chars): `Free PDF Tools, No Upload: 399 Browser Tools | KissThePDF`. Use it only if the tool count is kept in sync site-wide.
- **Meta description (126 chars):** `Merge, compress, sign and convert PDFs free, plus invoices, fonts and JSON tools. Runs in your browser: no upload, no sign-up.`
- **H1 (43 chars):** `Free PDF tools that never upload your files`
- **Subhead / opening (94 chars):** `Free PDF tools that never upload your files, plus 288 more for invoices, fonts, code and data.`
  - If used as the subhead under the H1 above, shorten it to: "Plus 288 more for invoices, fonts, code and data. Free, private, right in your browser."
  - The 288 assumes 399 total minus 111 PDF tools. Recompute it once the 111/131 PDF count is reconciled.
- **Corrections:**
  - "Still curious? The docs explain how every tool works, and the blog covers invoices, fonts, privacy and honest comparisons." → "Still curious? The how-to guides explain every tool step by step." (Only while `/guides` exists. Otherwise point to `/security` and `/privacy`.)
  - Compress PDF card: "Reduce file size while optimizing for maximal PDF quality." → "Shrink PDFs for email and form uploads while keeping text sharp."
  - Merge PDF card: "Combine multiple PDF files into one unified document." → "Combine PDFs into one file, in any order."

---

### Quality gate

- Competitors actually fetched and read: Adobe (#1), PCWorld (#3), WPS 2026, PDF24, Smallpdf, BentoPDF. Fast Company (#2) and Peerlist were 403, marked not verifiable, and nothing was inferred from them.
- More than 3 semantic gaps found: 8 listed.
- Non-obvious findings:
  - the "KissPDF" alias collision with kisspdf.net
  - the stale "open source" Peerlist listing
  - the domain did not appear for its own brand query in my search tool
  - the H2 containing link text
  - the 111 vs 131 count mismatch
  - the uncommitted deletions that would orphan about 9 homepage links
- Every rewrite above has a character count.
