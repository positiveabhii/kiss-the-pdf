# Page Audit: https://www.kissthepdf.space/free-fonts

Audit date: 2026-12-04. Skill: SuperSEO `page-audit`.

## Research notes and limits (read first)

- **Page fetch:** raw HTML fetched with curl (HTTP 200, Vercel, `x-nextjs-prerender: 1`, 315 KB). It is the real page, not a bot challenge. Title, meta, canonical, robots, OG/Twitter and all JSON-LD below come from that source.
- **Rendered UI:** the font grid, preview box and filters are rendered client-side. I could not run JavaScript, so anything about the rendered grid (card count above the fold, mobile layout, CLS, image dimensions) is **not verifiable from fetch**. The server HTML holds: the H1, a one-line tagline, the sidebar nav, and an `inert`, off-screen (`translate-x-full`) `<aside id="tool-info">` drawer with all the body copy, FAQ and the 117 per-font links.
- **SERP:** my search tool is not Google, and a direct Google fetch was not permitted in this environment. The positions below are what the search tool returned for `free fonts`; they are **not verified Google positions**. Results 1-3 were freelancer.com, websiteplanet.com and thefreecountry.com. thefreecountry.com **would not fetch** (TLS certificate mismatch), and fontspace.com (#5) returned **HTTP 403**, so I could not read either one. In their place I read **fonts.free** as the third competitor. It ranked #3 for the related query `free fonts download library preview` and is the closest match in format (an OFL/Apache library with self-hosting and no sign-up). Nothing below describes a page I did not read.

---

## Step 1: Page facts (from raw HTML)

| Element | Value |
|---|---|
| Title tag | `Free Fonts: Preview and Download (OFL) \| KissThePDF` (51 chars) |
| Meta description | `Browse 117 free fonts for commercial use. Type your own text, compare weights and download TTF and web fonts with the licence included. No sign-up.` (147 chars) |
| Meta keywords | present (ignored by Google; includes "hindi fonts free download", "google fonts download") |
| Canonical | `https://www.kissthepdf.space/free-fonts` (self, correct) |
| Robots | `index, follow` |
| `<html lang>` | `en` |
| OG / Twitter | Complete set. `og:image` is the generic sitewide `/og.png` (1200x630) with the title as alt text. `og:type=website` |
| H1 | `Free Fonts` |
| Tagline (server HTML, visible) | `Preview and download 117 free, open-licensed font families.` |
| H2s | About Free Fonts / How to Download a Free Font / Frequently Asked Questions / **Compress a PDF to a specific size** (heading over the 117 font links) / Related Tools |
| H3s | 4 HowTo steps + 7 FAQ questions |
| Body copy | about 1,070 words including nav and the link list; about 600 words of real prose (one About paragraph, 4 steps, 7 FAQs) |
| Internal links | 154 total: 117 to per-font pages (`/inter-font` ... `/noto-sans-gujarati-font`), plus /premium-font-alternatives, /font-pairing, /fancy-text-generator, /font-viewer, /type-scale-generator and sidebar nav. In-prose contextual links: only Noto Sans Devanagari, Hind, Mukta and Premium Font Alternatives |
| External links | Only Buy me a coffee. No link to the OFL text, the google/fonts repo or any licence source |
| Images | No `<img>` in the server HTML |
| JSON-LD | WebSite (+SearchAction), Organization (sameAs: a personal LinkedIn, a personal Instagram, GitHub), SoftwareApplication+WebApplication (`browserRequirements: "Requires JavaScript and WebAssembly enabled."`, Offer price 0), BreadcrumbList (Home > Fonts `/tools/fonts` > Free Fonts), HowTo (4 steps), FAQPage (7 Qs) |
| Date published / updated | None (not in HTML or schema) |
| Author | None |

**Sitewide findings checked on sibling pages:**
- `/montserrat-font` and `/premium-font-alternatives` carry the same stray H2 **"Compress a PDF to a specific size"**. It is a template bug, not a one-off.
- `/montserrat-font` has **0** `href="/free-fonts"` links. The spokes do not link back to the hub.
- `/tools/fonts` has the title **`Free Fonts for Commercial Use – Download & Pair | KissThePDF`** and the H1 **`Free fonts`**. It targets the same head term as `/free-fonts`, which is keyword cannibalisation, and it is also the parent in this page's breadcrumb.

## Step 2: Primary keyword

**Primary: `free fonts`. Secondary: `free fonts for commercial use`.** The slug and the H1 are exactly "free fonts", while the meta description leads with "free fonts for commercial use", which is also the page's real differentiator (every family is OFL, Apache or UFL).

---

## CONTENT IDENTITY (Phase 0)

- **What it actually does:** this is a tool page, a filterable, previewable library with ZIP download. It is built to win the download and to send users into 117 per-font pages and 41 premium-alternative pages. It is a **category hub** for a programmatic font cluster.
- **Content type:** a category page (e-commerce-style grid) crossed with a tool landing page. The relevant red flags for that type are: an editorial layer that must be unique and should sit near the grid rather than in place of it, `CollectionPage`/`ItemList` schema, and hub-and-spoke linking.
- **Journey stage / intent:** solution-aware, with mixed transactional ("download") and commercial-investigation ("which free fonts are safe for commercial use") intent.
- **Success looks like:** ranking for "free fonts for commercial use" and its long-tail variants, then downloads, returning users, and link equity flowing to the per-font pages.
- **Claim vs structure mismatch:** yes. The page claims to be a library of 117 fonts, but crawlers see an H1, one tagline, and a hidden, `inert` drawer of copy under a heading about compressing PDFs. None of the 117 families appear as indexable cards with category, licence and designer. The hub's most valuable information (which font is which category, licence and script) exists only in the client-rendered UI.

## COMPETITIVE POSITION (Phase 1)

### 1A. Competitors read

**#1 freelancer.com - "120 best free fonts for designers"** (read; the fetched text was truncated after font #33)
- Format: a numbered listicle in categories (Sans Serif, Serif, ...). Each font gets an H3, a preview image and an outbound link.
- Angle: a curated, designer-facing list. Byline "Ruchi" (writer and social-media profile, no design credentials). Published Sep 2019, updated May 5 2021.
- Licensing: **no per-font licence**. "Absolutely free" is unsupported. Links go to Behance, Dafont, Font Squirrel, Google Drive and designer sites.
- E-E-A-T: named author, designer credits and quotes, but stale (2021) and full of errors ("Oswold", fonts filed in the wrong category).
- Length: about 2,500-3,000 words visible; full length not verifiable.
- What it does better: **a preview image per font, use-case notes per font, and category H2s**.
- Gap to exploit: no licence verification, no downloads, out of date.

**#2 websiteplanet.com - "70+ Best Free Fonts for Designers – for Commercial Use in 2026"** (read)
- Format: a long listicle (about 6-7k words) with 9 category H2s (Serif, Sans, Slab, Brush/Script, Headline, Retro, Futuristic, Monospace, Dingbats), a "How to choose" section, a "10 Fonts to Avoid" section and a 7-question FAQ.
- Angle: free **for commercial use**, with a year in the title.
- E-E-A-T: named author with photo and bio (graphic designer), "Number of Updates: 16", a testing-methodology page, an affiliate disclosure and first-person opinions ("one of my personal favorites").
- Licensing: only a blanket claim; no per-font licence. It notes no repackaging or reselling, says extended licences may be needed for logos, and warns that dingbats are often non-commercial.
- What it does better: **choosing guidance** (project, aesthetic, competitors, pairing), **things to avoid**, freshness signals, a real author, and FAQ coverage of "logo", "are free fonts safe" and "TrueType vs ...".
- Gap to exploit: no installation help, no hosting, links out to sites that require sign-up, and only a blanket licence claim. KissThePDF can do every one of these better.

**#3 (substitute) fonts.free - "Free Fonts: Download & Embed Open-Source Fonts"** (read; original #3 thefreecountry.com not verifiable)
- Format: a directory with H1 "2132+ Free Fonts", category tiles with counts (Sans 779, Serif 374, Display 524, Handwriting 361, Mono 94), Popular/New/Apache sections, a 4-question FAQ and an A-Z browse.
- Angle: open licences (OFL, Apache, MIT, UFL, CC0), embed code, self-hosted WOFF2, no account. **This is the same proposition as KissThePDF, with 18x the catalogue.**
- E-E-A-T: a "5.0/5 (3)" rating, a company entity in the footer, licence pages, DMCA and About links.
- Length: about 350 words of body copy, so it is thin like KissThePDF. Its rankable content is the **visible grid with counts and licence labels**.
- What it does better: **its catalogue and category structure are server-visible**, it has a per-licence landing page, the H1 contains a number, and it offers "Compare" and "Identify" features.
- Gap to exploit: no Indian scripts, no premium-lookalike search, no install guide, no curation rationale.

### The #1 thing competitors do better
They **show the fonts in indexable form**: a preview image or card per font, category headings and counts. The KissThePDF hub shows a crawler a bare link list under a wrong heading, inside an inert drawer.

### The #1 gap to exploit
**Licence certainty.** Neither listicle names a per-font licence; both make blanket "free for commercial use" claims and send users to third-party sites, some of which require sign-up. KissThePDF has the per-family licence (checked against google/fonts), ships it in the ZIP, adds Indian scripts and a paid-font lookalike search, and requires no account. Make "every font verified for commercial use, licence included" the visible, structured core of the page: a licence column, a licence explainer, and a "what you can't do" section.

### 1B. Semantic landscape
- **Central entities:** SIL Open Font License 1.1, Apache License 2.0, Ubuntu Font Licence, Google Fonts / google/fonts repo, Font Squirrel, Dafont (as the cautionary contrast), TTF / OTF / WOFF2 / variable font, @font-face, font-display, GDPR (Munich Regional Court ruling, Jan 2022, on Google Fonts IP transfer), Font Book / Windows Fonts settings, Devanagari, Tamil, Bengali, Gujarati scripts, Reserved Font Name, designer/foundry names (e.g. Julieta Ulanovsky for Montserrat, Rasmus Andersson for Inter).
- **Attributes to cover:** licence permissions (commercial, logo, embedding in PDF and apps, modification, resale), category, number of weights, variable axis, script/language support, x-height and use (body vs display), file size.
- **Predicates an expert uses:** embed, subset, self-host, pair, kern, track, licence, rename (Reserved Font Name), bundle, install, fall back, preload. The page uses preview, filter, download, install and self-host, which is about 5. That is the threshold, not a strength.
- **Expert follow-up questions missing:** Can I use these in a logo, and can I trademark that logo? Can I embed them in a PDF or an app? (Directly relevant to a PDF site, since OFL allows embedding.) What does "you can't sell the font on its own" mean in practice? OTF vs TTF vs WOFF2? What is a variable font? Why are some "free fonts" (Dafont) personal-use only? How do I avoid a font licence trap?

### 1C. Intent alignment
The SERP returned by my tool is **mixed**. Positions 1-2 are curated listicles (commercial investigation), with directories (FontSpace, fonts.free, FFonts) close behind. The page's tool/directory format fits the directory half. The listicle half can be served by adding curated "best free fonts for X" editorial blocks to the hub. The best opportunity is the **commercial-use** modifier, where listicles make unverified blanket claims and directories mix personal-use fonts in with the rest.

---

## SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 5/10 | 🟡 |
| 2. Semantic Depth & Topical Completeness | 4/10 | 🔴 |
| 3. E-E-A-T Signals | 4/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 5/10 | 🟡 |
| 5. Technical On-Page SEO | 5/10 | 🔴 |
| 6. Engagement, Distribution & Discoverability | 4/10 | 🟡 |
| 7. Conversion & Business Impact | 6/10 | 🟢 |
| **TOTAL** | **33/70** |  |

---

## DETAILED FINDINGS PER DIMENSION

### 1. Information Gain & Originality: 5/10
**Works**
- Real differentiators that none of the three competitors offer: licences checked against the official google/fonts repo; a ZIP with static TTF, WOFF2, an `@font-face` CSS file, the licence and a README; search by paid typeface ("typing Gotham or Futura surfaces the closest free fonts"); Indian-script families; nothing sent to a font service while browsing; and AI recommendations on the user's own key.

**Doesn't work**
- The originality lives in the **feature list, not the information**. There is no data a reader could cite: no per-licence counts, no per-category counts, no "fonts we rejected and why", no curation criteria for "hand-picked".
- "Hand-picked library of 117" never says **how** the 117 were chosen, which is the most quotable thing the page could publish.

**Recommendations**
- Publish the selection method as a short "How we picked these 117" block: e.g. "Started from the N families in google/fonts, kept those with at least X weights, Latin Extended coverage, and a licence file present; dropped Y for Z." Turn the numbers into EAV triples: "OFL: 109 families, Apache 2.0: 7, UFL: 1" (use the real counts).
- Add a "Fonts we left out" note (e.g. popular Dafont fonts that are personal-use only). That information gain counters both listicles.

### 2. Semantic Depth & Topical Completeness: 4/10
**Works**
- Correct core entities: SIL OFL, Apache 2.0, Ubuntu Font Licence, WOFF2, `@font-face`, GDPR, Devanagari (Hindi, Marathi, Nepali), Tamil, Bengali, Gujarati, Font Book, plus named families (Inter, Montserrat, Poppins, Playfair Display, Lora, EB Garamond).

**Doesn't work**
- About 600 words of prose, with **no category definitions**. Serif, sans, display, handwriting, mono and Indian scripts are listed but never explained or populated in indexable text. The 117 links under the bogus H2 carry no category grouping.
- Few EAV triples. Nothing like "[OFL] [permits] [embedding in PDFs and apps]" or "[Montserrat] [weights] [9 + italics]".
- Missing competitor subtopics: **how to choose a font** (websiteplanet's H2 + 5 H3s), **fonts to avoid / licence traps** (websiteplanet), **use in logos** (websiteplanet FAQ), **"are free fonts safe"** (websiteplanet FAQ), **category browsing with counts** (fonts.free), **per-licence browsing** (fonts.free "Apache 2.0 licensed").

**Recommendations**
- Add server-rendered category H2s with 3-5 representative families each and a one-line use case. Example: "Sans serif (52) – Inter for UI, Montserrat for headlines, Lato for body text".
- Add a licence explainer table: Licence | Commercial use | Logos | Embed in PDF/app | Modify | Sell font alone. Fill it in for OFL, Apache 2.0 and UFL.
- Add FAQs that searchers actually ask: "Can I use a free font in a logo?", "Can I embed these fonts in a PDF?" (a natural tie-in for a PDF tool site), "TTF vs OTF vs WOFF2?", "Why is a Dafont font not safe for commercial use?"

### 3. E-E-A-T Signals: 4/10
**Works**
- A concrete trust claim: "checked against the official google/fonts repository" and "unmodified copies".
- An honest limits statement: paid fonts "must be licensed from their foundry".
- Transparent AI data handling ("Only your description and the list of family names are sent").
- Not YMYL, so the bar is lower.

**Doesn't work**
- **No author, no date, no "last verified" stamp** anywhere in the HTML or schema. websiteplanet shows a named designer-author and "16 updates".
- No outbound citation to the OFL text, the google/fonts repo or the Munich GDPR ruling, although all three back the page's claims.
- Organization `sameAs` points to a personal Instagram and LinkedIn, which is a weak entity signal for a brand.
- **Factual nuance (FAQ 1):** "The one common restriction is that you cannot sell the font files on their own." That is an OFL clause. Apache 2.0 does not forbid selling the files. Rewrite (below).
- **Schema accuracy:** `browserRequirements: "Requires JavaScript and WebAssembly enabled."` is very likely copied from a PDF-tool template. Verify it and drop WebAssembly if the font library does not use it.

**Recommendations**
- Add "Licences last verified against google/fonts on <date>", plus a visible changelog line ("Added Geist and Geist Mono, Nov 2026").
- Link "SIL Open Font License" to openfontlicense.org and "google/fonts repository" to the GitHub repo.
- Show a creator line: "Curated by <name>, who builds KissThePDF". Make it a Person with a real bio page, not just a social link.

### 4. Structure, Readability & Time-to-Value: 5/10
**Works**
- For a human, time-to-value is excellent. H1 + tagline + the live preview tool is "type and see" in seconds (rendered UI not verifiable, but described in the copy).
- Prose is plain, in the active voice, with short sentences. The 4 HowTo steps are concrete.
- No spelling errors found. British "licence" is used consistently, but the meta keywords and ranking terms use "license": US searchers type "license". Consider "license" in title and meta (see below).

**Doesn't work**
- **H2 "Compress a PDF to a specific size"** sits above the 117 font links (`<section><h2>Compress a PDF to a specific size</h2>`). It is a template bug repeated on per-font and premium-alternative pages. It tells Google that the hub's biggest link block is about PDF compression.
- All prose sits in an `inert`, off-screen drawer behind a button labelled "About this tool & FAQ" (the label is `hidden sm:inline`, so mobile users see only an icon). Google generally indexes such content but may weight it less, and users rarely open it.
- The "About" section is one 190-word paragraph. Readers who only scan the H2s and first sentences learn nothing category-specific.

**Recommendations**
- Rename the H2 to "All 117 free font families", group the links under H3s by category, and fix the template so the heading comes from each page's own data.
- Move a 60-100 word intro and the category blocks **into the main flow** under the grid (the category-page pattern: editorial below the grid, not in a drawer).

### 5. Technical On-Page SEO: 5/10
Prioritised in POP order (Group A first).

**Group A**
- **Title** (51 chars): contains "Free Fonts", but "(OFL)" is jargon most searchers don't type and is partly inaccurate, since Apache and UFL families exist too. It omits the money modifier "commercial use" and the number 117. Neither listicle can match the number, and fonts.free proves a count works in the H1.
- **H1** "Free Fonts": bare. Matches the head term but leaves the secondary keyword and the differentiator out of the strongest heading.
- **Body:** thin and mostly in the drawer (see D4).
- **URL** `/free-fonts`: good.
- **Cannibalisation:** `/tools/fonts` uses the title "Free Fonts for Commercial Use – Download & Pair" and the H1 "Free fonts", competing for the same query. Retitle the hub as a fonts-tools index (rewrite below) and give "free fonts for commercial use" to `/free-fonts`.

**Group B**
- H2s are generic ("About Free Fonts", "Related Tools") apart from the broken one. No H2 contains "commercial use", "download" or any category term.
- **Anchor text to this page:** per-font spokes do not link back (`/montserrat-font` has 0 links to `/free-fonts`), and the breadcrumb parent is `/tools/fonts`, not `/free-fonts`. 117 spokes plus 41 alternative pages, all without contextual "Browse all 117 free fonts" anchors, is the biggest unused internal-link lever on the site.

**Group C**
- No images in the server HTML, so no alt text to evaluate. Rendered card previews are not verifiable.

**Group D (CTR and SERP features only)**
- Meta description: 147 chars, over the 140 target, so it will likely be truncated before "No sign-up".
- Schema: the HowTo and FAQPage markup is fine for machines, but Google retired HowTo rich results (Sept 2023) and FAQ rich results (May 2026), so expect no SERP feature from either. Missing: **`CollectionPage` + `ItemList`** of the 117 families (each `ListItem` → `/x-font` URL), which is the type-appropriate markup for a category hub. Fix the WebAssembly claim. Breadcrumb parent should arguably be `/free-fonts` on spokes, not on this page.
- AI Overviews: the FAQ answers are crisp and quotable (good). A licence table and a "can I use free fonts commercially" 40-word answer box would make the page easier to cite.

### 6. Engagement, Distribution & Discoverability: 4/10
**Works**
- Complete OG and Twitter tags with a 1200x630 image.
- The tool (custom preview text, filters, pairings) should drive repeat use. Rendered behaviour is not verifiable.

**Doesn't work**
- `og:image` is the generic sitewide `/og.png`, not a type specimen, which is a missed chance on a visual topic. There is no Discover-ready hero image.
- No shareable asset: no "117 fonts by licence" stat, no specimen sheet, no "free lookalikes for Gotham/Helvetica" graphic.
- Mobile: the "About" button collapses to an icon (`hidden sm:inline` label). Not verifiable further.

**Recommendations**
- Generate a per-page OG specimen image ("117 free fonts, licence included", set in 6 of the families).
- Publish one linkable asset from the existing data: "The free lookalike for 41 paid fonts – cheat sheet" (PNG + page).

### 7. Conversion & Business Impact: 6/10
**Works**
- The value prop is in the server HTML within 5 seconds: "Preview and download 117 free, open-licensed font families." "No sign-up" and "Runs in this browser · nothing uploaded" are strong friction killers.
- A single clear action (Download ZIP). Optional AI that doesn't gate anything.

**Doesn't work / not verifiable**
- The CTA, above-the-fold layout and download flow are client-rendered and not verifiable.
- No social proof (download counts, "used by", a rating), whereas fonts.free shows a rating.
- No path from a downloaded font into the site's ~480 other tools. For example: "Now use it: add text to a PDF in Montserrat" is a natural next step for a PDF site.

---

## SEMANTIC GAP ANALYSIS (content brief)

Add the following, server-rendered and in the main flow:

1. **Licence matrix** (entities: SIL OFL 1.1, Apache 2.0, Ubuntu Font Licence; attributes: commercial use, logos, embedding in PDF/app/ebook, modification, Reserved Font Name, sale of font alone). Competitors only make blanket claims; this is the information-gain anchor.
2. **Category sections with counts and picks**: Sans serif, Serif, Slab, Display, Handwriting/Script, Monospace, Indian scripts. Each gets 3-5 named picks and a use case. websiteplanet has 9 category H2s and fonts.free shows counts; the audited page has none in indexable form.
3. **"How to choose a free font"**: purpose (body vs display), x-height and legibility, weights needed, script support, pairing (link /font-pairing). websiteplanet covers this; the audited page does not.
4. **"Free fonts to be careful with"**: personal-use-only Dafont and FontSpace fonts, "demo" versions, dingbats. websiteplanet's "10 Fonts to Avoid" and dingbat warning show the demand.
5. **Use-case FAQs:** logo use (and trademarking), embedding in PDF (link to the site's PDF editor), OTF vs TTF vs WOFF2, variable fonts, `font-display: swap` and preloading for web use.
6. **Expert predicates and EAVs:** subset, preload, self-host, embed, fall back; values such as "WOFF2 is roughly 30% smaller than TTF" (verify before publishing), per-family weight counts, and the Munich court GDPR ruling (LG München I, 20 Jan 2022, 3 O 17493/20).

---

## TOP 5 QUICK WINS

1. **Fix the template H2.** Change `Compress a PDF to a specific size` TO `All 117 free font families` on `/free-fonts` (and the equivalent on every per-font and alternatives page). This is a sitewide Group B error on the page's biggest link block.
2. **Title tag.** Change FROM `Free Fonts: Preview and Download (OFL) | KissThePDF` (51) TO `117 Free Fonts for Commercial Use: Preview & Download` (53). It adds the commercial modifier and a concrete number and drops the jargon "(OFL)", which is also inaccurate for the Apache/UFL families.
3. **Resolve cannibalisation.** Change the `/tools/fonts` title FROM `Free Fonts for Commercial Use – Download & Pair | KissThePDF` TO `Font Tools: Pairing, Premium Alternatives & More | KissThePDF` (61), and change its H1 from "Free fonts" to "Font tools". One URL should own "free fonts".
4. **Link spokes back to the hub.** Add a contextual line on all 117 `/x-font` pages and 41 alternative pages: "Montserrat is one of [117 free fonts for commercial use](/free-fonts)…", and make `/free-fonts` the breadcrumb parent of the per-font pages.
5. **Meta description + FAQ fix.** Use the 139-char meta below and correct FAQ 1's resale sentence. Also remove "WebAssembly" from `browserRequirements` if the library doesn't use it.

## TOP 5 STRATEGIC IMPROVEMENTS

1. **Server-render the catalogue** under the grid as category H2s (Sans, Serif, Display, Handwriting, Mono, Indian scripts), each with counts, licence, weights and a one-line use case, linking to the per-font pages. This turns a bare link list into a crawlable category page and matches what fonts.free and the listicles expose.
2. **Bring the copy out of the inert drawer.** Keep the drawer for the FAQ if you like, but move a 300-600 word editorial layer (intro, licence matrix, how-to-choose) into the main flow below the tool.
3. **Build the licence-certainty moat.** Add a licence matrix, a "last verified against google/fonts on <date>" stamp, links to the OFL text and the repo, a "fonts we left out and why" block, and per-licence filter pages (e.g. `/free-fonts?licence=apache` rendered as a real indexable sub-hub only if there is enough unique content).
4. **Add `CollectionPage` + `ItemList` schema** for the 117 families, and a Person entity for the curator with a real about page. These are trust and entity signals for a young domain, not ranking levers.
5. **Create a linkable asset from your own data:** "Free lookalikes for 41 paid fonts" (Gotham → Montserrat, Helvetica → Inter, etc.) as a specimen image plus a page. Also cross-link font downloads to the PDF tools ("Use this font in a PDF"), which none of the competitors can do.

## REWRITTEN ELEMENTS

**Title tag (53 chars):**
`117 Free Fonts for Commercial Use: Preview & Download`
(The 66-char version with ` | KissThePDF` will truncate; let Google's site name show the brand.)

**Meta description (139 chars):**
`Type your own words to preview 117 free fonts, then download TTF, WOFF2 and CSS with the licence. OK for logos and client work. No sign-up.`

**H1 (29 chars):**
`Free Fonts for Commercial Use`
Keep the visible tagline underneath with the number: `117 open-licence families. Preview with your own text, download with the licence included.`

**Opening paragraph (server-rendered, in the main flow, about 75 words):**
> Every font here is free for commercial use: logos, client work, websites, apps, print and PDFs. All 117 families are under the SIL Open Font License, Apache 2.0 or the Ubuntu Font Licence, checked against the official Google Fonts repository, and each download ships with its licence file. Type your own words to preview them, filter by style or script (including Hindi, Tamil, Bengali and Gujarati), or search for a paid font like Gotham to find its closest free match.

**Factual correction, FAQ 1 ("Are these fonts really free for commercial use?"):**
> Yes. Every family is under the SIL Open Font License, Apache License 2.0 or the Ubuntu Font Licence. All three allow commercial use in print, logos, websites, apps, videos and embedded in PDFs. Under the OFL, which covers most families here, you may not sell the font files by themselves, and a modified version cannot reuse a Reserved Font Name. The licence for each family is in its ZIP.

**H2 over the link list:** `All 117 free font families` (with H3s per category).

---

## Quality gate
- Competitors actually read: freelancer.com (partially, truncated), websiteplanet.com (full), fonts.free (full). thefreecountry.com and fontspace.com could not be read and are not described.
- Semantic gaps from competitors: at least 5 (how-to-choose, fonts to avoid, logo use, category structure with counts, per-licence browsing).
- Non-obvious findings: the sitewide "Compress a PDF" H2 template bug, `/tools/fonts` cannibalisation, spokes not linking to the hub, the OFL-vs-Apache resale inaccuracy, and the WebAssembly schema claim.
- Not verified: Google's actual SERP positions, rendered UI and mobile layout, real traffic and impressions (no GSC provided).
