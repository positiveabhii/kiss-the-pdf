# Page Audit: https://www.kissthepdf.space/resume-maker

Audit date: 2026-12-04. Method: raw HTML fetched with curl (HTTP 200, 268 KB, the real page, not a bot challenge), visible server text extracted, SERP pulled with a web search tool (US results), competitors fetched as raw HTML or through a fetch tool. The tool UI renders client-side and could not be executed, so anything only the running tool shows (template thumbnails, the 15 examples, the Check panel, mobile rendering) is marked **not verifiable from fetch**.

---

## Step 1: Page Facts (from raw HTML)

| Element | Value |
|---|---|
| Title tag | `Free Resume Maker: ATS Templates, PDF & Word \| KissThePDF` (57 chars) |
| Meta description | `Free resume maker with 24 ATS-friendly and modern templates, a live preview, resume checks and PDF or Word download. Private: no sign-up and no upload.` (151 chars) |
| Canonical | `https://www.kissthepdf.space/resume-maker` (self) |
| Meta robots | `index, follow` |
| Meta keywords | present (ignored by Google) |
| H1 | `Free Resume Maker` (styled `truncate`, 17-19px, uppercase, in the tool header) |
| H2/H3 | H2 About Resume Maker · H2 How to make a resume (4× H3 steps) · H2 Frequently Asked Questions (6× H3 questions) · **H2 "Compress a PDF to a specific size"** (sits above resume links; mislabeled) · H2 Related Tools |
| Body copy | ~713 words of visible server text incl. nav; the editorial part is about 480 words |
| Where the copy sits | Inside `<aside id="tool-info" role="dialog" inert="">`, an off-canvas drawer, closed on load. The trigger label "About this tool & FAQ" is `hidden sm:inline`, so mobile shows only an info icon |
| Images | 0 `<img>` in the server HTML |
| Internal links | 43 total; 1 in-body contextual link (`PDF to Word` in the FAQ); 8 resume links (Resume Builder, CV Maker, ATS Resume Builder, Fresher Resume Maker, Resume Templates, 3 role examples); 5 "Related Tools" (Word Counter, Compress PDF, PDF to Word, Merge PDF, Markdown Editor) |
| External links | 1 (Buy me a coffee). No outbound citations |
| JSON-LD (in raw HTML) | WebSite (+SearchAction), Organization, SoftwareApplication+WebApplication (Offer price 0), BreadcrumbList (Home > Business > Resume Maker), HowTo (4 steps), FAQPage (6 Q&A) |
| Open Graph / Twitter | Configured; `og:image` is the generic sitewide `/og.png` (1200×630); `og:image:alt` repeats the title; `og:type` website |
| Publish / updated date | None in HTML or schema |
| Author byline | None. Organization `sameAs` points to a personal LinkedIn, a personal Instagram and a personal GitHub |
| Hreflang | None |

**Sibling pages on the same domain (all `index, follow`, self-canonical, in the sitemap):** `/resume-builder` ("Resume Builder Online: Free, No Sign-Up", H1 "Online Resume Builder"), `/cv-maker`, `/ats-resume-builder`, `/fresher-resume-maker`, `/resume-templates`, `/software-engineer-resume`, `/data-analyst-resume`, `/product-manager-resume`. The text differs (about 12% 5-gram overlap with /resume-maker), but `/resume-builder` targets the same intent as this page (see 1C).

## Step 2: Primary Keyword

**"resume maker" (head) / "free resume maker" (modifier).** The URL slug is `resume-maker`, the H1 is "Free Resume Maker", and the title and meta both lead with "Free Resume Maker"; "ATS resume", "resume PDF/Word" and "resume builder no sign up" are secondary.

## Step 3: SERP Research

Query "resume maker" (web search tool, US; exact Google ordering and SERP features such as AI Overview **not verifiable**):

1. Canva: canva.com/create/resumes/ ("Free Resume Builder - Online Resume Maker")
2. Adobe Express: adobe.com/express/create/resume
3. ResumeBuilder.com (Bold LLC)
4. Resumaker.ai
5. ResumeBuild.com
6. CVMaker.com
7. MyPerfectResume
8. Resume-Now
9. Reactive Resume (rxresu.me)

The "free resume maker" query returned Adobe, Freepik, Monster, WPS, Canva (/tools/resume-maker/), Visme, Zety, Venngage, Piktochart, Jobscan, Fotor, ResumeBuilder.com, a MakeUseOf roundup ("free resume builders without watermarks") and others.

**Fetch results:**
- **#1 Canva: NOT READABLE.** HTTP 403 via curl and via the fetch tool, on both /create/resumes/ and /tools/resume-maker/. Nothing below says what Canva's page covers.
- **#2 Adobe Express: read** through the fetch tool (curl got a 403).
- **#3 ResumeBuilder.com: read** in full from raw HTML (2,797 words of body text).
- **Substitutes for the unreadable #1:** #4 Resumaker.ai (read in full, 3,203 words) and #9 Reactive Resume (read in full, 3,289 words; the closest analog: free, PDF/Word/JSON export, browser-side ATS check).

---

## PHASE 0: Content Identity

- **What it's actually trying to do:** get someone who wants a resume to start typing into the tool right away, and rank a young domain for a head term owned by Canva, Adobe and the Bold LLC brands.
- **Content type:** a tool landing page (SaaS-style product page). Under the type lens (closest rows: Product page / Service page), the red flags are no visible editorial copy, no visuals of the product and no proof.
- **Journey stage:** solution-aware to product-aware. The searcher knows they want a resume tool and is choosing one.
- **Intent:** transactional ("make one now"), with a strong commercial-investigation layer ("which one is actually free?").
- **Success looks like:** ranking top 10 for "free resume maker" / "resume maker no sign up", sessions that start the builder, PDF/DOCX downloads, and return visits.
- **Claims vs structure mismatch:** **Yes, significantly.** The page's best argument (a genuinely free PDF + Word download with no account, while the #3 result gives free users TXT only) sits in a closed, `inert` drawer that most visitors never open. The only copy that is visible without a click is the H1 "Free Resume Maker" and a one-line tagline. On mobile, the drawer trigger has no text label.

**Content Identity summary:** a strong, privacy-first tool wrapped in a near-empty landing page. The indexable copy is well written but hidden behind a drawer, is about a fifth the length of the competitors' copy, and never makes the one comparison that would win the click.

## PHASE 1: Competitive & Semantic Landscape

### 1A: SERP & Competitor Analysis

**#1 Canva: not verifiable** (403 on both URLs). Only its SERP title, "Free Resume Builder - Online Resume Maker", is known. It shows Canva targets "maker" and "builder" in one title.

**#2 Adobe Express (adobe.com/express/create/resume)**
- Format: tool landing page plus a template gallery (46 template thumbnails visible), a 3-step how-to, and 10 FAQs. About 1,000-1,200 words (fetch-tool estimate).
- Angle: **upload your existing resume (PDF/DOCX/DOC, up to 20 MB) and AI reformats it into a template**, with no sign-in needed; "ATS-optimized templates"; "Free to use · No credit card required".
- Covers that KissThePDF doesn't: resume definition ("What is a resume?"), "How far back should a resume go?" (10-15 years), recommended layout, multipage resumes, **editing a resume you already have**, adding a photo, portfolio in the same project.
- E-E-A-T: brand only. No author, no stats, no reviews. Security claims (TLS 1.2, AES-256).
- Does better: visual proof (template grid above the fold) and an import path for people who already have a resume.
- Gap to exploit: "ATS-optimized" is never explained, and Express is a design tool (an ATS risk). Its upload path sends your file to Adobe.

**#3 ResumeBuilder.com**
- Format: long tool landing page, 2,797 words; H1 "The Best Online Resume Builder"; 7 H2s; 15+ FAQs; Service/Offer/Speakable schema.
- Angle: outcome stats ("38% more interviews", "23% more likely to get a job offer", "hired 36% faster"), "500+ templates/examples", mobile, import, a live counter ("Over 33,862 resumes created today").
- Covers that KissThePDF doesn't: mobile building, importing a resume, resume examples by job (nursing, teacher, bartender…), PDF vs text format, data-privacy compliance (GDPR/CCPA), AI rewrite example ("Spanish" → full bullet), cover letter pairing, career-advice links.
- E-E-A-T: Trustpilot widget, press "As seen in", review quotes, "certified professionals", footnoted methodology for the counter.
- **Critical fact it discloses:** "Free users have access to … TXT file downloads"; PDF/Word needs "$2.95 for 14-days, then $23.95 billed every four weeks". Its own H1 says "free" while PDF is paid.
- Does better: social proof, breadth of examples, depth of FAQ.
- Gap to exploit: **its "free" is TXT-only.** KissThePDF gives a free real-text PDF and DOCX, which is the single most persuasive comparison available, and the page never says it.

**#4 (substitute) Resumaker.ai**
- Format: landing page + long SEO essay, 3,203 words.
- Angle: "It takes only 5 seconds to screen your resume", 10 resume-writing tips, resume vs CV, what to include, chronological order, cover letter definition.
- E-E-A-T: "4.6" rating badge, company logos with hire counts, "13633 resumes created today". The copy is generic and inflated ("Error-Proof Guarantee… infallible proofreader").
- Gap: KissThePDF's copy is far more precise. Resumaker's depth is padding, but it does cover writing advice (quantify, reverse-chronological, no first person, keywords from the JD) that KissThePDF only hints at.

**#9 (substitute, closest analog) Reactive Resume (rxresu.me)**
- Format: product page that *shows* the product: a full sample resume ("Alex Morgan") is rendered in the HTML, then 7 numbered feature sections (Write, Design, Check, Tailor, Share, Prepare, Remember), 18 named templates, 9 FAQs plus FAQPage schema.
- Angle: free, open-source, no ads or paywall; **ATS "Check" runs in the browser, "0 uploads"**, and shows "What a parser reads" (a parsed view with a "⚠ mixed format" date warning and an "ATS readability 58/100" score); job tailoring with a requirement-by-requirement fit check; shareable public link; interview prep.
- Does better: demonstrates the ATS claim instead of asserting it; concrete EAV-rich sample data ("activation rose from 31% to 44%"); privacy stated as a number ("0 uploads").
- Gap: it needs an account ("Sign in"). KissThePDF needs none, has India-specific formats (CGPA, declaration) and 15 complete examples versus their 1 demo.

**Where KissThePDF stands:** it is the only result read that combines no account, free PDF **and** DOCX, and local-only processing, yet it is the thinnest visible page in the set and has no proof elements. **#1 thing competitors do better:** they show the product (template grids, a sample resume, a parser view) and back it with proof. **#1 exploitable gap:** "free" in this SERP is mostly a lie (TXT-only at ResumeBuilder.com, likewise Zety per the search snippet), and nobody puts a "what's actually free" table on the page.

### 1B: Semantic Context Analysis

- **Central entities:** resume, CV, applicant tracking system (ATS), job description, keywords, template, resume format (reverse-chronological / functional / hybrid), sections (contact, summary, experience, education, skills, projects, certifications), cover letter, PDF, DOCX, plain text, recruiter, LinkedIn, fresher/new grad, CGPA, declaration, action verbs, quantified achievements.
- **Attributes:** page length (1 vs 2 pages), years of history (10-15), column count, font embedding/selectable text, file format, date format consistency, margins and font size, photo (yes/no by country), page size (A4 vs US Letter).
- **Relationships (EAV):** [ATS] [parses] [single-column, standard headings]; [two-column layout] [risk] [misordered parsing]; [resume] [length] [1 page under ~8-10 yrs]; [PDF] [text] [selectable, ToUnicode-mapped]; [India fresher resume] [includes] [CGPA, declaration]; [US resume] [excludes] [photo, DOB]; [A4] [used in] [India/UK/EU], [Letter] [used in] [US/Canada].
- **Predicates an expert uses:** parse, tailor, quantify, tighten, reorder, mirror (JD keywords), flag, embed, export, autosave, fit (to page), import, proofread, benchmark.
- **Questions an expert would address that the page misses:** Does the PDF have a watermark? What does "ATS-friendly" mean in practice (which parsers, what breaks)? A4 or Letter? Should I add a photo? Can I import my old resume or LinkedIn? How do I move my resume to another device (JSON)? Does it work on a phone?
- **Nodes competitors have that this page lacks:** import existing resume (Adobe, ResumeBuilder, Reactive Resume), mobile building (ResumeBuilder), resume vs CV (Resumaker), how far back to go (Adobe), PDF vs TXT choice (ResumeBuilder), parser view / ATS score (Reactive Resume), examples by job title (ResumeBuilder), sharing a link (Reactive Resume), privacy compliance language (ResumeBuilder).

### 1C: Search Intent Alignment

- Dominant intent: **transactional tool pages**. Every result read was a builder landing page (plus one roundup for "free resume maker").
- Format match: yes, the page *is* the tool. That's the main structural advantage, but the editorial layer that tells Google and the user why to pick this tool is hidden and thin.
- **Synonym consolidation:** Google treats "resume maker" and "resume builder" as one intent. Canva's title targets both; ResumeBuilder.com and resumebuild.com rank for "maker". KissThePDF runs **/resume-maker** and **/resume-builder** as separate indexable pages with near-identical titles ("Free… No Sign-Up"). On a young domain this splits links and relevance between two URLs for the same SERP.
- Best opening: the **"free (really) + no account"** angle. It fits commercial-investigation searchers and the "free resume maker no sign up / no watermark" long tail, where the big brands can't follow.

---

## PHASE 2: Deep Audit

### Dimension 1: Information Gain & Originality: 4/10

**Works**
- A few facts appear in no competitor read: "The PDF embeds its fonts with a Unicode map, so parsers read your words exactly"; the Indian corporate format "with personal details and a declaration"; education "with CGPA or percentage"; BYOK AI where "only the resume text and job description are sent, straight to your provider; nothing changes until you click Apply, and Undo reverts it".
- Precise counts: 24 templates, "five strict ATS layouts", 15 examples "from a B.Tech fresher to an operations director".

**Doesn't work**
- There is no original data at all: no test showing the ATS layouts parse correctly, no parser output, no before/after bullet.
- The strongest new information for this SERP (free PDF + DOCX with no account, versus TXT-only "free" plans) is absent.
- Nothing a reader would quote or link to.

**Recommendations (non-obvious)**
1. **Publish a parse test.** Export one ATS template and one two-column template, run both through 2-3 publicly available parsers or ATS-checkers, and show the extracted text side by side ("Two-column: Skills merged into Experience"). This turns the FAQ claim into evidence, and it is the kind of content that earns backlinks.
2. **Add a "What's free here vs elsewhere" table** with sourced facts: ResumeBuilder.com free = TXT, PDF from $2.95/14 days then $23.95/4 weeks (its own FAQ). Add a competitor column only for what you have verified, and date the table.
3. Show **one before/after bullet from the Check feature** ("Responsible for sales" → flagged "no number" → "Grew territory revenue 32% in FY24").

### Dimension 2: Semantic Depth & Topical Completeness: 5/10

**Works**
- Good entity coverage for a 480-word page: ATS, single-column, standard headings, two-column, job description, missing keywords, cover letter, CGPA, declaration, academic CV, page breaks, local storage, JSON backup, DOCX.
- Domain predicates present (about 8): tailor, quantify ("achievements without numbers"), flag, compare, embed, autosave, reorder, fit (to page). That clears the "fewer than 5" cap.
- EAV values: 24 templates / 5 ATS / 15 examples / 1 page under ~8 years / 6 output formats. That's about 6 per 500 words, mid-band.

**Doesn't work**
- Missing competitor subtopics (named gaps): **importing an existing resume** (in 3 of the 4 competitors read), **mobile use** (ResumeBuilder), **resume formats: reverse-chronological / functional / hybrid** (ResumeBuilder template nav, Resumaker), **resume vs CV** (Resumaker; you even own /cv-maker), **how far back to go** (Adobe), **PDF vs text file choice** (ResumeBuilder), **parser view / ATS score** (Reactive Resume).
- No A4 vs US Letter, photo/no-photo by country, or file-naming advice. "Page size" is mentioned only as a setting.
- The "Check" feature's rules are listed, but not their thresholds (what counts as a "long bullet"?).

**Recommendations**
- Add FAQ answers with values: "How long should each bullet be? Check flags bullets over N words." "A4 or Letter? A4 for India/UK/EU, Letter for US/Canada; switch in Design." "Should I add a photo? India/EU: often; US/UK: no, because of bias rules." "Can I import my old resume? [answer honestly]."
- Name the 24 templates and the 15 examples in server HTML (a short list or table). Each name is an entity and long-tail hook ("operations director resume example").

### Dimension 3: E-E-A-T Signals: 4/10

Experience heuristic: specific, datable, first-person observations = 0. Experience is absent.

- **Experience (2/10):** no screenshots, no sample output, no "we tested", no images at all in server HTML.
- **Expertise (6/10):** the copy is accurate and nuanced. It gives the trade-off ("Two-column and creative designs are fine to email but can confuse older systems"), an edge case ("Academic CVs can run longer"), and the mechanism (ToUnicode font embedding). This is expert, not generalist, writing.
- **Authoritativeness (4/10):** there is a topical cluster (8 resume pages + LinkedIn tools), which is real. But there is no named maker, and the Organization `sameAs` points to a personal Instagram (`abhii__jainn`) and personal LinkedIn/GitHub, which weakens the brand entity instead of strengthening it.
- **Trust (5/10):** the privacy architecture is specific and verifiable ("built, previewed and exported in your browser… local storage"; AI goes "straight to your provider"). Limitations are disclosed (back up JSON before clearing browser data). But there's no date, no "last updated", no about/maker info on the page, and no proof of the ATS claim. Resume data is personal data, so this privacy story deserves top billing, not a drawer.

**Recommendations**
- Add a 2-3 line "Who builds this" block: a named maker, why it's free (Buy me a coffee), and a link to /contact. Use `Person` schema for the maker and keep `Organization.sameAs` to brand-owned profiles only.
- Add "How we keep your resume private": a one-sentence test the user can run ("open DevTools → Network, click Download PDF: zero requests"). Reactive Resume wins trust with "0 uploads"; a self-check you can run beats that.
- Add `dateModified` to the SoftwareApplication and a visible "Updated Dec 2026 · 24 templates" line.

### Dimension 4: Structure, Readability & Time-to-Value: 5/10

**Works**
- For a tool user, time-to-value is instant: the builder *is* the page.
- The drawer copy is tight, active and plain: short paragraphs, logical About → How-to → FAQ order. FAQ answers front-load the answer ("No.", "Yes, optionally.", "Put education first…").

**Doesn't work**
- **The editorial copy is in an `inert`, off-canvas `<aside>` closed by default.** Visitors never see it unless they click, and on mobile the trigger is an unlabeled info icon (`hidden sm:inline` on the text). Google usually indexes collapsed content, but the reader gets none of the persuasion, and any weighting penalty is a risk you don't need.
- **Mislabeled heading (exact location):** the H2 just above the resume link pills reads **"Compress a PDF to a specific size"**, yet the links under it are Resume Builder, CV Maker, ATS Resume Builder… The same bug is on /resume-builder, so it's a template-level defect, and an H2 is a Group B on-page element.
- The "About Resume Maker" drawer has the label twice (a `<p>` title plus an H2).
- H2s are generic ("About Resume Maker", "Frequently Asked Questions") and carry no intent modifiers.

**Language quality (exact locations)**
- FAQ "Can I edit the resume in Word?": "Yes. More formats, Word (.docx) gives an editable…" is hard to parse. Fix: "Yes. Choose More formats → Word (.docx) for an editable…"
- How-to step 3: "Set the font, colour, spacing…" uses British "colour" on an `en_US` page; elsewhere the site uses "color". Pick one.
- UI names used as plain words without formatting ("Fill in Content", "run Check", "Set your target in Design") read as typos. Bold or quote the UI labels: **Content**, **Check**, **Design**.
- FAQ "Should a resume be one page or two?": "under about eight years" hedges twice. Use "under roughly 8-10 years", which is also closer to the common guidance.

### Dimension 5: Technical On-Page SEO: 6/10

Prioritized Group A → D.

**Group A**
- **Title (57 chars):** has the keyword, fits the width, and has a click reason (ATS, PDF & Word). Fine, but it spends characters on "| KissThePDF", an unknown brand, and leaves out the strongest differentiator in this SERP ("No Sign-Up"), which only your /resume-builder sibling uses. See rewrites.
- **URL:** `/resume-maker`, exact match. Good.
- **H1:** "Free Resume Maker", exact match. It's rendered with `truncate`, so keep any new H1 short.
- **Body:** about 480 editorial words, all in a closed drawer, against 1,000-3,300 for the competitors read. This is the weakest Group A element.
- **Cannibalization:** /resume-maker and /resume-builder target one SERP with near-identical promises. Pick one as the head-term page (this one has the stronger title) and reposition /resume-builder on a distinct angle, or 301 it if it adds nothing distinct.

**Group B**
- H2 bug: "Compress a PDF to a specific size" (fix sitewide). Rename it to "More resume tools and examples".
- No H2 uses a keyword variant ("free resume builder", "ATS resume", "resume templates").
- Internal links: only 1 in-body contextual link. The resume pills are good anchors, but "Related Tools" spends slots on Merge PDF and Markdown Editor instead of /readability-checker, /linkedin-headline-generator and /linkedin-banner-resizer, which fit the job-seeker task. Add contextual in-copy links: "ATS layouts" → /ats-resume-builder, "fresher example" → /fresher-resume-maker, "academic CV" → /cv-maker.

**Group C:** no images, so no alt text. Template thumbnails with alt text ("Campus ATS resume template, one column") would add relevance.

**Group D**
- Meta description is 151 chars (over the 140 guideline, so the tail "no upload" risks truncation on mobile). See rewrite.
- Schema is correct and well formed. HowTo and FAQPage rich results are retired (Sept 2023 / May 2026), so expect no SERP feature from them; they still help machine parsing. Enrich `SoftwareApplication` with `featureList`, `screenshot`, `dateModified`, `softwareVersion`. Don't add `aggregateRating` without real reviews.
- **AI Overview / snippet readiness:** good. FAQ answers open with a direct answer. Add a 40-55-word definition-style paragraph as the first visible text ("KissThePDF Resume Maker is a free…") and a comparison table. Tables are what AI Overviews lift for "free vs paid" queries.

**Not verifiable from fetch:** rendered CLS/LCP, mobile layout, image dimensions in the tool UI.

### Dimension 6: Engagement, Distribution & Discoverability: 4/10

- **Discover:** not a Discover candidate (tool page, no hero image, generic headline). That's acceptable; don't chase it.
- **Social:** OG/Twitter tags exist, but `og:image` is the sitewide generic `/og.png` and `og:image:alt` just repeats the title. A shared link to "resume maker" shows a PDF-site card. Make a page-specific 1200×630 card showing two template thumbnails and the text "Free PDF + Word. No sign-up."
- **Shareable assets:** none. A parse-test image (D1) or a "free vs 'free'" table is the tweetable asset.
- **Behavioral:** the tool should drive long dwell time (autosave, multiple resumes), but this is **not verifiable from fetch**. A user who wanted to compare templates first sees no visual in the server HTML. Pogo-stick risk depends on how fast the client UI paints.
- **Rich result eligibility:** BreadcrumbList is the only active rich-result type present. That's fine.

### Dimension 7: Conversion & Business Impact: 6/10

(Scored for its conversion goal: start building and download.)

- **Works:** zero friction (no account, no upload) is the best conversion design in the SERP. The value prop in title, meta and tagline ("Build an ATS-friendly resume from 24 templates or 15 examples… Runs in this browser · nothing uploaded") is clear.
- **Doesn't:** the tagline is the *last* text in the server HTML. Whether it's above the fold in the rendered UI is **not verifiable**. There's no social proof anywhere (competitors use counters, ratings, press, logos). There's no stated "no watermark / no paywall at download" promise, which is the exact fear this SERP trains users to have, given ResumeBuilder.com's TXT-only free tier.
- **Recommendations:** put a one-line promise strip by the Download button ("Free PDF & Word. No watermark, no account, no paywall at download", but only if every part is true). Add a lightweight, honest proof element (e.g. "Downloads today" only if measured, or a quote from a real user with permission). Don't fabricate counters.

---

## PHASE 3: OUTPUT

### CONTENT IDENTITY
A transactional tool landing page for "resume maker" whose product is a better fit for searchers than most of the SERP (free PDF + DOCX, no account, local-only), but whose page structure hides the argument: about 480 words in a closed `inert` drawer, no visuals, no proof. Structure does not match the goal of winning a comparison-minded "free resume maker" click.

### COMPETITIVE POSITION
Against Adobe Express, ResumeBuilder.com, Resumaker.ai and Reactive Resume (Canva #1 not readable), this page has the most honest offer and the thinnest, least visible content. **#1 thing competitors do better:** they show the product and prove it: template grids (Adobe, 46 thumbnails), a rendered sample resume and parser view (Reactive Resume), and social proof (ResumeBuilder). **#1 gap to exploit:** "free" in this SERP often means TXT-only or a paywall at download (ResumeBuilder.com's own FAQ: TXT free, PDF from $2.95 then $23.95 per 4 weeks). A visible, dated "what's actually free" comparison is the strongest move available to this page.

### SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 4/10 | 🔴 |
| 2. Semantic Depth & Topical Completeness | 5/10 | 🟡 |
| 3. E-E-A-T Signals | 4/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 5/10 | 🔴 |
| 5. Technical On-Page SEO | 6/10 | 🟡 |
| 6. Engagement, Distribution & Discoverability | 4/10 | 🟡 |
| 7. Conversion & Business Impact | 6/10 | 🟡 |
| **TOTAL** | **34/70** |  |

### DETAILED FINDINGS PER DIMENSION
See Phase 2 above. Each dimension lists strengths, problems with exact locations and recommendations.

### SEMANTIC GAP ANALYSIS

Content brief: what to add, in visible server HTML.

| Gap | Present in | Add as |
|---|---|---|
| Import an existing resume / LinkedIn | Adobe, ResumeBuilder, Reactive Resume | FAQ: "Can I import my old resume?" Answer honestly; if unsupported, say so and point to JSON import or /pdf-to-word |
| Mobile building | ResumeBuilder | FAQ: "Can I make a resume on my phone?" |
| Resume formats: reverse-chronological / functional / hybrid | ResumeBuilder (template nav), Resumaker | H2 "Which resume format should you use?" with a 3-row table → which templates fit each |
| Resume vs CV | Resumaker (and your own /cv-maker) | 2-sentence FAQ linking /cv-maker |
| How far back / how long | Adobe (10-15 yrs) | Extend the one-vs-two-page FAQ with a "how far back" value |
| PDF vs Word vs plain text | ResumeBuilder | FAQ: "PDF, Word or plain text: which do I send?" (PDF by email, DOCX when a recruiter asks, TXT for paste-in forms) |
| Parser view / ATS score | Reactive Resume | Screenshot or text block: "What an ATS reads from the Campus template" |
| Examples by job title | ResumeBuilder (20+ shown), Reactive Resume (demo) | List the 15 examples by name with links where a page exists |
| Privacy compliance language | ResumeBuilder (GDPR/CCPA) | One line: no server copy exists, so nothing to breach, sell or delete |
| Expert predicates missing | (all) | parse, mirror (JD keywords), import, proofread, share |
| EAV values missing | (all) | A4 vs Letter by region; bullet-length threshold; number of ATS templates by name; DOCX limits (single column) |

### TOP 5 QUICK WINS

1. **Fix the mislabeled H2 sitewide.** Change "Compress a PDF to a specific size" to "More resume tools and examples" on /resume-maker (and /resume-builder, plus wherever the cluster template renders). Right now a Group B element sends a contradictory topical signal.
2. **Change the meta description FROM** the current 151-char text **TO** "Make a resume free: 24 ATS-friendly templates, 15 examples, PDF and Word download. No account, no paywall, nothing uploaded." (124 chars). It fits, and it names the paywall fear the SERP creates.
3. **Change the title FROM** `Free Resume Maker: ATS Templates, PDF & Word | KissThePDF` (57) **TO** `Free Resume Maker: ATS Templates, PDF & Word, No Sign-Up` (56). "No Sign-Up" is a click reason the top brands can't match; Google will usually append the site name anyway.
4. **Surface the copy.** Render the "About" paragraph and the FAQ below the tool as normal page content (keep the drawer as a shortcut if you like), and give the mobile trigger a visible text label. Same words, but now readers see them, and nothing hangs on how Google weights an `inert` dialog.
5. **Swap low-relevance related tools** (Merge PDF, Markdown Editor) for /readability-checker, /linkedin-headline-generator and /linkedin-banner-resizer, and add 3 in-copy contextual links ("ATS layouts" → /ats-resume-builder, "fresher example" → /fresher-resume-maker, "academic CV" → /cv-maker).

### TOP 5 STRATEGIC IMPROVEMENTS

1. **Resolve /resume-maker vs /resume-builder cannibalization.** Make /resume-maker the head-term page for both "resume maker" and "resume builder" (as Canva does in one title). Either 301 /resume-builder here, or rebuild it around a clearly different job (e.g. "resume builder for students"), and point all cluster links for the head term to one URL.
2. **Build a "Free, really" comparison section:** a dated table of what each popular builder gives free users (download formats, watermark, account required), with a source link for every cell. Only publish cells you have verified; ResumeBuilder.com's TXT-only free tier is already documented on its own page. This is the information-gain asset the SERP lacks.
3. **Show the product in server HTML:** a grid of the 24 templates (real thumbnails, alt text, ATS badge), plus 3-4 named example resumes. That matches Adobe's and Reactive Resume's visual proof and adds long-tail entities.
4. **Publish an ATS parse test:** export ATS and two-column templates, run them through publicly available parsers, and show the extracted text with dated methodology. Link it from the ATS FAQ. Use it as backlink bait and as the Experience proof the page lacks.
5. **Grow the editorial layer to about 1,200 words, below the tool:** a formats table, A4/Letter and photo-by-country guidance, a bullet before/after from Check, a privacy self-test, plus a named maker and a "last updated" line. All of it uses the brief in the Semantic Gap table.

### REWRITTEN ELEMENTS

**Title tag**
- Current (57): `Free Resume Maker: ATS Templates, PDF & Word | KissThePDF`
- Recommended (56): `Free Resume Maker: ATS Templates, PDF & Word, No Sign-Up`
- Alternative keeping the brand (60): `Free Resume Maker: 24 ATS Templates, PDF & Word | KissThePDF`. Only use this if you reword it, because only 5 of the 24 are strict ATS layouts and "24 ATS Templates" overstates that.

**Meta description**
- Current (151): `Free resume maker with 24 ATS-friendly and modern templates, a live preview, resume checks and PDF or Word download. Private: no sign-up and no upload.`
- Recommended (124): `Make a resume free: 24 ATS-friendly templates, 15 examples, PDF and Word download. No account, no paywall, nothing uploaded.`
- Alternative (121): `Free resume maker: 24 templates, 15 examples, a built-in ATS check and real PDF + Word downloads. No account, no paywall.`
- Only use "no paywall" / "no watermark" if every download format is free without a watermark. That could not be verified from fetch.

**H1**
- Current: `Free Resume Maker`. Keep it: it's exact-match and the header `truncate`s longer text. If the layout can take it: `Free Resume Maker: PDF & Word, No Sign-Up` (41).

**Opening paragraph (first visible text below the tool, about 55 words, written to be lifted into snippets)**
> KissThePDF Resume Maker is a free resume builder that runs entirely in your browser. Pick one of 24 templates (five strict ATS layouts) or one of 15 example resumes, fill in a guided form, and download a real-text PDF or an editable Word file. No account, no upload, and no paywall at download.

**Sections with errors or unclear wording**
- FAQ "Can I edit the resume in Word?" FROM "Yes. More formats, Word (.docx) gives an editable single-column version…" TO "Yes. Choose **More formats → Word (.docx)** for an editable single-column version…"
- How-to step 3: "colour" → "color" (page locale is en_US).
- FAQ "Should a resume be one page or two?" FROM "under about eight years of experience" TO "under roughly 8-10 years of experience". This removes the double hedge and matches common guidance.
- H2 "Compress a PDF to a specific size" → "More resume tools and examples".
- Organization `sameAs`: replace personal Instagram/LinkedIn/GitHub with brand-owned profiles, and put the founder in a separate `Person` entity.

### Side note (outside the scored audit)
The sidebar links to `/guides` (200 on the live site today). In the local working tree, the guides route files show as deleted but not yet committed. If that ships, the sidebar "Guides" link will start returning 404, so remove the link in the same deploy.

---

## Quality Gate
- Competitors actually fetched: Adobe Express (fetch tool), ResumeBuilder.com, Resumaker.ai and Reactive Resume (raw HTML, read in full). Canva (#1) returned a 403 twice and is reported as not verifiable; nothing is inferred about it.
- Semantic gaps from competitors: 9 named, each tied to the competitor that has it.
- Non-obvious recommendations: the inert-drawer exposure, the sitewide mislabeled H2, maker-vs-builder cannibalization, the "free really" table built on a competitor's own pricing disclosure, and the parse-test asset.
- Every rewrite is char-counted and limited to claims the page itself makes; claims I couldn't verify (no watermark, no paywall) are flagged as conditional.
