# E-E-A-T Audit: KissThePDF (https://www.kissthepdf.space/)

**Audit date:** 2026-12-04
**Method:** SuperSEO `eeat-audit` skill. I fetched raw HTML with curl, so JSON-LD and headers were read directly, and used WebFetch and WebSearch for rendered content and off-site research.
**Pages audited (live):** `/`, `/contact`, `/privacy`, `/security`, `/tools`, `/ai-tools`, `/guides`, `/guides/how-to-merge-pdf-files`, `/compress-pdf`, `/invoice-generator`, `/gst-invoice-generator`, `/smallpdf-alternative`, `/government-exam-pdf-tools`, `/compress-neet-category-certificate-pdf`, `/llms.txt`.
**Not found (404):** `/about`, `/about-us`, `/terms`, `/terms-of-service`, `/terms-of-use`, `/privacy-policy`, `/legal`, `/how-it-works`. `/blog` redirects to `/`.
**References loaded:** `experience-detection-playbook.md`, `fastest-eeat-wins.md`, `eeat-signal-embedding.md`, `about-pages.md`, `author-schema-templates.md`, `ymyl-scoring-rubric.md`.

**Page type and YMYL call:** This is a tool site, not an article site. Most tools (PDF, design, developer) are not YMYL. The **GST invoice generator, invoice generator, EMI/SIP/GST calculators and the government exam/Aadhaar pages are YMYL-adjacent** (financial and civic). The rubric says to lean toward YMYL when unsure, so the stricter rubric is applied to those pages in a separate YMYL sub-score below. The headline scorecard covers the site as a whole.

**Live site vs. working tree:** The local repo has deleted `/guides`, `/guides/[slug]` and the five `*-alternative` pages, and that change is not deployed. On the live site, `/guides` (48 guides) and `/smallpdf-alternative` still return 200, and the homepage footer still links to them. Findings below describe the live site. Where the pending deploy changes a finding, I say so.

---

## E-E-A-T Scorecard

| Signal | Score | Key Gap |
|---|---|---|
| Experience | **4/10** | The tools are real and the guides include detailed hands-on behaviour, but nowhere does the maker say he did, tested or hit something. There is no build story, screenshots or failure stories. |
| Expertise | **6/10** | Technically precise and mostly correct. But the GST rate slabs are out of date on a financial page, some compression claims are unsourced, and the site contradicts itself on file-size limits. |
| Authoritativeness | **3/10** | The domain was registered on 2026-09-02, about 3 months ago. There is no About page and almost no third-party mentions. The "KissPDF" alias collides with a different product (kisspdf.net), and the one listing found still calls the site "open source". |
| Trustworthiness | **5/10** | The privacy model is excellent and verifiable. But the security page claims a CSP that is not served, the Smallpdf comparison is inaccurate and unsourced, there is no Terms page, the policy is undated, and tool counts and limits disagree across pages. |
| **Total** | **18/40** | Below the line where E-E-A-T helps the site keep rankings. Trust and Authority are the weak points. |

**YMYL sub-score (GST/invoice pages, YMYL rubric: E10 / Ex12 / A8 / T10):** Experience 3, Expertise 6, Authoritativeness 2, Trust 5 = **16/40** (YMYL rubric: "below 25: do not publish until rewritten"). The tool itself is fine. The score is held down by the out-of-date rate slabs, the lack of a named and credentialed author or reviewer, and the lack of a dated "rates as of" statement with an official source.

---

## What's Working

1. **The privacy model is the best E-E-A-T asset on the site** (`/privacy`). It is specific and checkable:
   - It names the ArrayBuffer and localStorage behaviour.
   - It lists exactly what is stored in the browser.
   - It discloses Google Analytics.
   - It explains the bring-your-own-key AI flow.
   - It is candid about third parties ("Google may use content sent on the Gemini free tier… DeepSeek stores data in China").
   - It gives two ways to verify the claims: watch the Network tab, or switch to airplane mode.

   This is a strong Trust signal and stronger privacy writing than most competitors have.
2. **The exam and ID pages are model YMYL pages.** `/compress-neet-category-certificate-pdf` quotes the NTA NEET (UG) 2026 bulletin word for word ("between 50 kb to 300 kb"), links the official bulletin PDF with a page number (p. 16), and shows "Last verified: 2 Dec 2026". Every card on `/government-exam-pdf-tools` shows a verified date. This is primary sourcing plus a dated check, which is exactly what the rubric rewards.
3. **The guides contain details only a builder would know.** The merge guide quotes the tool's real error strings ("… is password-protected.", "… isn't a PDF.", "Fix the highlighted page ranges."). It states edge cases: bookmarks are not copied, fillable forms stop being fillable, mixed A4/Letter page sizes are kept. It even recommends a competitor (Apple Preview) for small jobs. These are real Experience and Trust tells, even without first-person narration.
4. **The GST content is mostly accurate and correctly hedged.** Verified:
   - CGST Rule 46 fields and the 16-character serial number limit are correct.
   - The intra-state vs inter-state CGST+SGST/IGST logic is correct.
   - The GSTIN structure and mod-36 check digit are correct.
   - The HSN 4/6-digit rule at the ₹5 crore turnover threshold is correct.
   - Both the homepage FAQ and the HSN answer tell users to confirm with the GST portal or an accountant.
5. **The AI disclosures are honest.** `/ai-tools` says "AI can be wrong. Results are shown for review", explains which provider sees what, and says secret-handling tools deliberately have no AI.
6. **The contact page is direct.** It names a maker (Abhi), gives a real email address (abhijain3002@gmail.com), and links LinkedIn, Instagram and GitHub. It gives advice on safe bug reports ("Only attach a PDF if it contains nothing private") and points to responsible disclosure. `ContactPage` + `Person` schema is present.
7. **The schema is extensive and valid in shape.** It includes `Organization` with `sameAs`, `WebSite` + `SearchAction`, `SoftwareApplication` per tool, `HowTo`, `FAQPage`, `BreadcrumbList`, and `Article` on guides with `author` (Person, GitHub URL) and `datePublished`/`dateModified`.
8. **The topical cluster is large.** It has 399 tools in 16 categories, 48 guides (live), 14 exam pages, and 882 URLs in `sitemap.xml`. The internal linking between related tools is dense.
9. **There is visible `Updated` metadata on guides** ("Updated Nov 3, 2026 · 4 min read").

---

## What's Missing

### Experience

- **There is no first-person voice anywhere outside `/contact`.** The playbook counts zero first-person moment narrations on the homepage, the tool pages and the merge guide. The site is clearly built by someone who has hit these problems (the error strings and edge cases prove it), but the prose never says so.
  **Fix:** In each top guide or tool "About" block, add one sentence of maker testing, using numbers you actually measured. For example: *"When I tested Balanced mode on a 4.2 MB scanned marksheet, it came out at 980 KB with the text still sharp. Smaller mode got it to 290 KB but the stamp became soft."* Use real measured numbers only. The homepage demo card already shows 4.2 MB → 980 KB (−77%); back it with the real file type and settings.
- **There are no original screenshots or visuals of the tools at work.** The guides describe UI states but show none.
  **Fix:** Add one annotated screenshot per top-10 guide or tool page, for example the Network tab showing no upload, or the GST preview with the CGST/SGST split.
- **There is no build story.** The homepage says "Where we started: The PDF toolkit… still the heart of KissThePDF", but no page explains why Abhi built it, when, or what went wrong.
  **Fix:** Write an About page (see Structural) with 2–3 dated, specific moments. For example, the first tool shipped, a bug that taught you something (such as qpdf WASM memory on phones), and why you chose no-upload.

### Expertise

- **The GST rate slabs are out of date on a financial (YMYL) page.** `/gst-invoice-generator` says each item takes "a GST slab (0, 0.25, 3, 5, 12, 18 or 28 percent, or any custom rate)". GST 2.0 took effect on **22 September 2025** and moved to main rates of **5% and 18% plus a 40% rate** for luxury and sin goods, doing away with most 12% and 28% items ([Business Standard](https://www.business-standard.com/economy/news/gst-reforms-new-rates-slab-reduction-tax-cuts-exemptions-september-22-125092200171_1.html), [Tally](https://tallysolutions.com/gst/new-gst-rate-structure/), [Business Today](https://www.businesstoday.in/amp/latest/economy/story/gst-rate-cuts-notified-by-centre-effective-sept-22-companies-prepare-for-simplified-structure-494452-2025-09-17)). Sources disagree on when tobacco and pan masala moved to 40%, so check the official notification.
  **Fix:** Make the slab list 0, 0.25, 3, 5, 18, 40, plus custom. Keep 12 and 28 only as "legacy / transitional" options. Add a visible line: "GST rates as of [date], per CBIC notification [no.] — confirm the rate for your HSN/SAC." Also check `/gst-calculator` and the invoice template defaults for the same issue. I did not check those pages.
- **The compression claims are unsourced or overstated** (`/compress-pdf` FAQ):
  - "reductions often range from 30% to 80%" has no basis given.
  - "without degrading the vector quality of your text" is stated as a blanket fact.
  - "KissThePDF utilizes advanced browser-based stream optimization… WebAssembly compression algorithms" reads as marketing filler.

  **Fix:** Replace the range with a small, dated test table from your own files (file type, original size, each mode's output). Change the "no" answer to: "Text stays vector. Images in scanned PDFs are recompressed, so Smaller mode can soften scans."
- **E-invoicing is missing from the GST content.** The page says "Make a GST-compliant tax invoice without accounting software" but does not mention that businesses above the e-invoicing turnover threshold must report through the IRP.
  **Fix:** Add one "Who should NOT use this" line (fastest-wins #12). For example: "If your turnover requires e-invoicing, generate the IRN through the IRP. This tool makes a standard tax invoice PDF." Verify the current threshold before publishing. I did not verify it in this audit.

### Authoritativeness

- **The domain is very young.** whois shows `Creation Date: 2026-09-02` (GoDaddy). Nothing fixes this except time and earned mentions.
- **There is no About page** (`/about` returns 404). The only identity is "Abhi" on `/contact` and `meta author`. The GitHub profile behind the schema `sameAs` shows **"Abhi Jain", Software Engineer, Jaipur, Rajasthan, India**, 73 repos and 7 followers. Its `blog` field is empty, so it does not link back to the site. LinkedIn returned HTTP 999 (it blocks bots), so it is **not verifiable**.
- **There are almost no third-party mentions.** A search for "KissThePDF" / "kissthepdf.space" returned no independent coverage, reviews or citations. The only listing found is Peerlist ([peerlist.io/positiveabhii/project/kissthepdf--free-opensource-pdf-toolkit](https://peerlist.io/positiveabhii/project/kissthepdf--free-opensource-pdf-toolkit)). Its slug and search snippet describe the site as **"free, open-source"**, which contradicts the closed-source status stated in `llms.txt`. The page returned 403, so I could not read the full text.
- **The brand alias collides with another product.** The schema `alternateName` includes "KissPDF". [AlternativeTo's "KissPDF" listing](https://alternativeto.net/software/kisspdf/about) belongs to a **different product at kisspdf.net**, which is live with the title "Free Private PDF Tools That Work in Your Browser | KissPDF". It is a near-identical positioning and was added 2024-12-20. This muddies entity disambiguation: mentions of "KissPDF" may be credited to the other site, or the reverse.
- **The cluster is about to shrink.** The pending deploy deletes all 48 guides and the comparison pages. That removes most of the editorial, non-tool content that gives the domain topical depth. The tool pages remain, but their "About" blocks are short.

### Trustworthiness

- **The security page makes a claim that is false.** `/security` says "Our headers enforce strict CSP rules preventing inline script injections or unauthorized external network connections." I checked `curl -I` on `/` and `/compress-pdf`: **no `Content-Security-Policy` header** is served, and the HTML has no `<meta http-equiv>` CSP either. Only `strict-transport-security` is present. On a page whose purpose is trust, a security claim that can be checked and is false is the biggest Trust leak on the site.
  **Fix:** Ship a real CSP through `next.config` headers or `vercel.json`, then verify it. Until then, delete the sentence.
- **The security page contradicts the no-upload promise.** It says "Any file **uploaded** by a user is treated as untrusted input." The `HowTo` schema on `/compress-pdf` says "Upload PDF Document" as step 1, and it labels levels "Recommended, Maximum Compression, Low Compression", while the page meta says "Best quality, Balanced, Smaller".
  **Fix:** Use "opened" or "added" instead of "uploaded", and make the schema step names match the UI.
- **The Smallpdf comparison is inaccurate and unsourced** (`/smallpdf-alternative`, live; deleted in the working tree):
  - "Paywall / $9+ monthly": Capterra lists Smallpdf Pro at about **$15/month**. Other secondary sources vary. Smallpdf's own page gives no daily-task figure ([Smallpdf free vs Pro](https://smallpdf.com/blog/smallpdf-free-vs-pro-plan-comparison), [Capterra](https://www.capterra.com/p/172606/Smallpdf/pricing/)).
  - "1-2 daily tasks limit": only secondary reviews (EaseUS, TemperStack) report this, so it is **not verifiable** from Smallpdf.
  - It lists **"Closed source proprietary"** as a Smallpdf drawback, but KissThePDF is itself closed source (`llms.txt`: "Source: Closed source"). That is misleading.
  - It says "100+ free PDF tools" while the rest of the site says 399.
  - It has no date and no methodology.

  This matters even after the deploy, because the page may stay indexed or cached for a while. If any comparison page returns, give it a date, cite the competitor's own pricing page, and drop the "closed source" row.
- **The site contradicts itself on file-size limits:**
  - The merge guide says "The limit is 40 MB".
  - The homepage FAQ says "There is no server-side limit… The practical limit is your device's memory".
  - The `/compress-pdf` FAQ says "Is there a limit…? No."
  - `llms.txt` says "there are no file-size caps".

  Pick one true statement, for example "40 MB per file in Merge; other tools limited by device memory", and use it everywhere.
- **The site's numbers disagree with each other:**
  - Tool count: 399 (home, `/tools`, `llms.txt`), "100+" (`/smallpdf-alternative`), and the brief's "~480".
  - AI tools: `/ai-tools` meta says "70+ free tools", the body says "89".

  Generate these numbers from one source of truth.
- **Copy still refers to pages that no longer exist.** The homepage says "the blog covers invoices, fonts, privacy and honest comparisons", but `/blog` now redirects home. "The docs explain how every tool works" sits next to `/docs`, which returns a 308 redirect.
  **Fix:** Rewrite that FAQ intro.
- **No Terms page, no dated policy, and no operator identity:**
  - `/terms` returns 404.
  - `/privacy` has no "last updated" date and no named operator or jurisdiction. It says only "built and maintained by Abhi" on `/contact`.
  - The site discloses Google Analytics but does not mention GA cookies or any consent mechanism. No consent code was found in the homepage HTML.

  The invoice tools are used by businesses, so the absence of a Terms page with a "no tax/legal advice, verify outputs" disclaimer is a YMYL Trust gap.
- **Monetisation disclosure:** "Buy me a coffee" is disclosed clearly, and `/contact` says "no ads". That is fine. No affiliate links were found.

---

## Fastest Wins (under 30 minutes each, ordered by impact)

1. **Make the security claims true or remove them** (Trust +1 to +2). Remove or implement the CSP sentence on `/security`. Change "uploaded" to "opened" on `/security` and in the `/compress-pdf` HowTo schema. A false security claim on a privacy-first product is the highest-risk item in this audit.
2. **Fix the GST slab list and date it** (Expertise +1, YMYL Trust +1). Use 0 / 0.25 / 3 / 5 / 18 / 40 plus custom, with 12/28 marked legacy. Add "Rates as of [date], CBIC notification [no.] (link)" under the FAQ. Reuse the "Last verified" component the exam pages already use.
3. **Make the facts agree with each other** (Trust +1). Use one file-size statement everywhere (guide, homepage FAQ, compress FAQ, `llms.txt`). Use one tool count (399 or whatever the registry says). Use one AI count (89). Delete the stale "the blog covers…" and "docs" sentence on the homepage.
4. **Date the policy and add a minimal Terms page** (Trust +1). Add "Last updated: 2026-12-04" to `/privacy` and `/security`. Add a short `/terms` page covering: the tools are provided as is, outputs (tax invoices, exam uploads) must be verified by the user, no tax or legal advice, and GA cookie disclosure. Link both from the footer.
5. **Make the maker verifiable** (Authority +1). On `/contact`, use the full name "Abhi Jain, software engineer, Jaipur", matching GitHub. Set the GitHub profile's website field to `https://www.kissthepdf.space`. Edit the Peerlist listing to remove "open source". Drop "KissPDF" and "Kiss PDF" from schema `alternateName` and the homepage `<title>`, because kisspdf.net is a different product with the same positioning.

Each of these follows `fastest-eeat-wins.md`: Trust fixes come first because Trust sits at 4–6.

---

## Structural Recommendations

1. **Create a real `/about` page** (template: `references/content-types/about-pages.md`, 500–1,500 words):
   - A mission in plain words (no-upload, free, India-first business tools).
   - A dated founding story with 3–5 milestones (domain launched Sep 2026, tool count growth, AI BYOK launch, exam pages verified Dec 2026).
   - The maker section: real photo, name, role, GitHub/LinkedIn.
   - "How I test tools": the methodology for exam-spec verification and for compression and GST checks.
   - "What KissThePDF is not": not a tax adviser, not an e-invoicing (IRP) system, closed source but verifiable through the Network tab.

   Link it from the footer and the contact page. Add `Organization` with `founder`, `foundingDate` and `sameAs`, plus a `Person` entity (`author-schema-templates.md`), and point every guide's `author.url` at `/about` instead of GitHub.
2. **Add a "How we verify" methodology block to YMYL tools.** The exam pages already do this well (quote, official link, verified date). Use the same pattern on the GST invoice, GST calculator, EMI/SIP and Aadhaar-mask pages: the rule quoted, the official source (CBIC/GST portal, RBI or UIDAI), and the last-verified date. This is the single change that moves the YMYL sub-score most.
3. **Rebuild an editorial layer before or alongside the deploy that removes the guides.** Deleting 48 guides and the comparisons leaves tool pages with about 150-word "About" blocks. Two options:
   - (a) Keep the strongest guides (merge, compress, GST, OCR) and rewrite them with first-person test notes and screenshots.
   - (b) Fold the guide content into each tool page's "About this tool" section, with a short "What I found testing it" paragraph.

   Either way, keep the edge-case and limitation lists. They are already the strongest Experience tells on the site.
4. **Publish one original, citable asset.** For example, a dated test of "how small can each portal's PDF get" across 20 real certificate scans, or a public "Network tab proof" page with a screen recording. Original data is the realistic way for a 3-month-old domain to earn the third-party mentions it lacks.
5. **Earn external validation honestly.** List the site on AlternativeTo under its own name, as distinct from KissPDF. Do a Product Hunt launch and a Show HN/dev.to write-up of the no-upload architecture. Ask Indian freelancer and exam-prep communities for reviews. These are the only levers that move Authoritativeness. On-page work cannot.
6. **Ship a real security header set** (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and then describe it on `/security` with the actual policy string. A claim backed by a header anyone can inspect becomes a strong Trust signal.

---

## Competitor Benchmark (trust signals)

| Signal | KissThePDF | iLovePDF | Smallpdf |
|---|---|---|---|
| Named founder / company | "Abhi" (first name only, contact page) | Founder Marco Grossi, Barcelona-based company ([PDF Association profile](https://pdfa.org/?p=29751), [El Cronista](https://www.cronista.com/espana/actualidad-es/conoce-al-espanol-que-creo-la-herramienta-de-internet-que-todos-aman-ilovepdf)) | `/about` exists (200), but its content was **not verifiable** with my fetch tool |
| Security certification | None. CSP claimed but not served | ISO/IEC 27001, GDPR stated ([iLovePDF security](https://www.ilovepdf.com/help/security), [ISO blog](https://www.ilovepdf.com/blog/iso-27001-ilovepdf-certification)) | Not verified |
| Scale / social proof | None shown | "over 300 million people" (PDF Association profile) | Not verified |
| Data handling | No upload (strong, verifiable) | Uploads; files deleted after 2 h (company claim) | Uploads |
| About / Terms pages | No / No | Yes (help/security pages) | About yes |

Takeaway: KissThePDF beats both on privacy architecture, but loses badly on organisational transparency and external proof. The fixes above close the transparency gap. Only time and earned mentions close the proof gap. Canva was not benchmarked in depth because it is not a direct comparison for these E-E-A-T signals.

---

## Not verifiable in this audit

- LinkedIn profile content (blocked HTTP 999).
- Full text of the Peerlist listing (403). The "open source" wording comes from its URL slug and the search snippet.
- Smallpdf's official free-tier daily limit (not stated on its pricing page; secondary sources only).
- Smallpdf `/about` content (the fetch returned a truncated page).
- Whether `/gst-calculator`, the invoice template defaults and the EMI/SIP calculators share the out-of-date slab list (not fetched).
- The current e-invoicing turnover threshold (not checked; verify before adding the suggested line).
- The 30–80% compression claim (no test performed).

---

## Next Step

To apply the fixes, use the `improve-content` skill on `/security`, `/gst-invoice-generator` and `/compress-pdf`, and paste the "What's Missing" list as context.

Sources: [Business Standard – GST 2.0](https://www.business-standard.com/economy/news/gst-reforms-new-rates-slab-reduction-tax-cuts-exemptions-september-22-125092200171_1.html) · [Tally – new GST rate structure](https://tallysolutions.com/gst/new-gst-rate-structure/) · [Business Today](https://www.businesstoday.in/amp/latest/economy/story/gst-rate-cuts-notified-by-centre-effective-sept-22-companies-prepare-for-simplified-structure-494452-2025-09-17) · [AlternativeTo – KissPDF](https://alternativeto.net/software/kisspdf/about) · [Peerlist listing](https://peerlist.io/positiveabhii/project/kissthepdf--free-opensource-pdf-toolkit) · [Smallpdf free vs Pro](https://smallpdf.com/blog/smallpdf-free-vs-pro-plan-comparison) · [Capterra – Smallpdf pricing](https://www.capterra.com/p/172606/Smallpdf/pricing/) · [iLovePDF security](https://www.ilovepdf.com/help/security) · [iLovePDF ISO 27001](https://www.ilovepdf.com/blog/iso-27001-ilovepdf-certification) · [PDF Association – iLovePDF](https://pdfa.org/?p=29751)
