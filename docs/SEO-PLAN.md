# KissThePDF SEO plan

Last revised: 2026-12-02. Owner: whoever edits `src/config/seo/**`, `src/content/**` or a toolset. This plan covers the whole site: the original PDF toolkit and the newer Design, Developer, Data, Business, Utilities, Fonts and Security tools (about 370 tools, 280 preset pages, 86 blog posts, 48 how-to guides). AI is no longer a category; the AI tools sit in Reading, and `/tools/ai` already redirects to a planned `/ai-tools` hub (not built yet as of this revision; until it exists, link `/tools/reading` or the tools themselves).

The rules below are enforced by scripts wherever possible (see "Checks"). If a rule and a script disagree, fix one of them in the same change.

## 1. Positioning

- **Promise in every snippet:** free, runs in your browser, nothing uploaded, no sign-up. Say it in plain words ("no upload", "in your browser"), not jargon ("client-side").
- **PDF stays the brand anchor.** The home page and brand title keep "PDF" as the head term ("KissThePDF (KissPDF) – Free PDF & Online Tools, No Upload"). New categories win their own head terms through their hubs, tools and presets, not through the home page.
- **Closed source.** Never describe KissThePDF as open source or link a code repository. Privacy claims are backed by "check the Network tab", not by source access. Contact goes to `/contact`.
- **AI:** tools use the reader's own API key; the document goes from the browser to the chosen provider. Every page that mentions AI says this.
- **Analytics:** Google Analytics counts page visits; the site never sees files, typed text or results. Keep this sentence consistent everywhere (home FAQ, docs privacy, llms.txt).

## 2. Page types and what each one targets

| Page type | Route | Targets | Example head term |
|---|---|---|---|
| Home | `/` (+ `/hi`, `/pt`) | Brand + "free pdf tools" + "free online tools no upload" | free pdf tools |
| Category hub | `/tools/<category>` | The category's head term | free developer tools online |
| Tool | `/<tool-id>` | One task, one primary keyword | json formatter |
| Preset (variant) | `/<slug>` | A specific, high-intent variant of a task | compress pdf to 100kb, gotham font alternative, upi qr code generator |
| Guide | `/guides/<slug>` | "how to <task>" for one PDF tool | how to merge pdf files |
| Blog post | `/blog/<slug>` | Informational, comparison and roundup queries | what is a jwt, best free invoice generator |
| Blog tag | `/blog/tag/<tag>` | Hub for a topic; indexed only with ≥ 3 posts | — |
| Use-case page | `/government-exam-pdf-tools/...` | Exam and ID upload rules (English and Hindi) | neet photo size pdf |
| Comparison | `/<competitor>-alternative` | "<competitor> alternative" | ilovepdf alternative |
| Docs | `/docs/**` | Reference and trust ("how does it work", "is it safe") | — |

**One page per query.** Before writing a page, check that no other page already targets the same primary keyword. A blog post never targets the head term of a tool ("json formatter" belongs to `/json-formatter`; the post targets "how to format json safely").

## 3. Keyword clusters per category

Head term → page that owns it. Secondary terms are owned by presets or posts as listed. No search volumes are quoted here on purpose; prioritise with Search Console data once pages have impressions.

### PDF (Organization, Pages, Convert, Edit, Forms, Enhancement, Reading)
- Head terms: merge pdf → `/merge-pdf`; compress pdf → `/compress-pdf`; split pdf → `/split-pdf`; edit pdf → `/edit-pdf`; pdf to word → `/pdf-to-word`; jpg to pdf → `/jpg-to-pdf`; pdf to jpg → `/pdf-to-jpg`; sign pdf → `/draw-signature`; ocr pdf → `/ocr-pdf`; fill pdf form → `/fill-pdf-forms`.
- Size presets: compress pdf to 20kb … 2mb → `/compress-pdf-to-<size>`.
- Informational: "how to <task> pdf" → `/guides/*`; comparisons and alternatives → `/blog/*` and `/<competitor>-alternative`.
- AI (inside Reading): chat with pdf → `/chat-with-pdf`; summarize pdf → `/summarize-pdf`; hub `/ai-tools`.

### Security
- Head terms: password protect pdf → `/protect-pdf`; redact pdf → `/redact-pdf`; encrypt file online → `/encrypt-file`; password generator → `/password-generator`; exif remover → `/exif-remover`; totp generator → `/totp-generator`.
- Presets: remove location from photo → `/remove-photo-location`; ssh key generator → `/ssh-key-generator`; sha256 checksum → `/sha256-checksum`.
- Blog: remove location from photos, what is exif data, how to encrypt a file, how 2FA codes work, generate an ssh key, strong passwords, verify a checksum, redact a screenshot, are online converters safe, share files privately.

### Design
- Head terms: css gradient generator → `/gradient-generator`; color converter → `/color-converter`; color palette generator → `/color-palette-generator`; contrast checker → `/color-contrast-checker`; favicon generator → `/favicon-generator`; svg optimizer → `/svg-optimizer`.
- Presets: hex to rgb, rgb to hex, color picker, px to rem/em, svg to jpg/webp, text/emoji favicon.
- Blog: oklch explained, how to make a favicon, color contrast for accessibility.

### Developer
- Head terms: json formatter → `/json-formatter`; base64 encode decode → `/base64-encoder`; regex tester → `/regex-tester`; jwt decoder → `/jwt-decoder`; unix timestamp converter → `/timestamp-converter`; uuid generator → `/uuid-generator`; curl converter → `/curl-converter`; cron expression generator → `/cron-expression-generator`; subnet calculator → `/subnet-calculator`.
- Presets: json minifier, base64 decoder, url decoder, case converters, md5/sha256 generators, epoch converter, sql/css/js minifiers, fetch/axios code generators.
- Blog: what is a jwt, format json safely, regex cheat sheet, curl to fetch/python, unix timestamp explained, base64 explained, cron expression examples, browser-based developer tools.

### Data
- Head terms: csv viewer → `/csv-viewer`; csv to json → `/csv-to-json`; json to csv → `/json-to-csv`; csv cleaner → `/csv-cleaner`; json validator → `/json-validator`; mock data generator → `/mock-data-generator`.
- Presets: remove duplicate rows, sort and filter csv, tsv to csv, json unflatten, mock json/csv.
- Blog: how to convert csv to json, remove duplicate rows from csv.

### Business
- Head terms: invoice generator → `/invoice-generator`; gst calculator → `/gst-calculator`; quotation generator → `/quotation-generator`; receipt generator → `/receipt-generator`; profit margin calculator → `/profit-margin-calculator`; sip calculator → `/sip-calculator`.
- Presets: gst invoice generator → `/gst-invoice-generator`; vat calculator; sales tax calculator.
- Blog: make a GST invoice free, best free invoice generators, quotations, proforma vs tax invoice, EMI vs SIP, margin vs markup, freelance hourly rate, 15 tools for freelancers in India, UPI QR code, GST from total amount.

### Fonts
- Head terms: free fonts for commercial use → `/free-fonts`; premium font alternatives → `/premium-font-alternatives`; font pairing → `/font-pairing`; fancy text generator → `/fancy-text-generator`; ttf to woff → `/ttf-to-woff`.
- Presets: one page per font (`/<family>-font`, "montserrat font download"), one per premium alternative (`/gotham-font-alternative`, "helvetica alternative free"), fancy-text styles (`/instagram-font-generator`, `/cursive-font-generator`).
- Blog: Gotham alternatives, Helvetica alternatives, fonts for logos, resume fonts, how to pair fonts, Instagram fancy text, are Google Fonts free for commercial use.

### Utilities
- Head terms: emi calculator → `/emi-calculator`; unit converter → `/unit-converter`; cgpa to percentage → `/cgpa-to-percentage-calculator`; qr code generator → `/qr-code-generator`; word counter → `/word-counter`; time zone converter → `/time-zone-converter`; age calculator → `/age-calculator`.
- Presets: length/weight/temperature… converters; wifi/vcard/upi qr; character counter; wheel spinner; coin flip; barcodes.
- Blog: CGPA to percentage, tools for students, pages per 1000 words, GPA, EMI formula, meetings across time zones, Pomodoro, percentages, Wi-Fi QR, working days.

## 4. Internal linking rules

The goal: every indexable page is reachable in ≤ 3 clicks from the home page and links onward to at least four related pages.

1. **Home → hubs and money pages.** The home page links to every category hub (category grid), to ~30 tools and presets through the use-case section, and to the newest posts.
2. **Hub ⇄ tools ⇄ presets.** Each `/tools/<category>` lists all its tools, a "Ready-made presets" block (up to 24 presets built on its tools) and a "Guides and articles" block (posts whose `relatedTools` include its tools, then guides). Tool pages link back to their hub (breadcrumb) and to 4–6 related tools (`relatedToolsFor`). Preset pages link to sibling presets and the base tool.
3. **Tool → guide.** PDF tools with a guide link to it; the guide links back to the tool.
4. **Blog → tools.** Every post links to ≥ 4 internal pages in the body (checked), lists 3–6 `relatedTools` (rendered as a tools panel) and 2–3 `relatedPosts`. Link the most specific page: the preset (`/compress-pdf-to-100kb`), not the generic tool, when the post is about that preset.
5. **Blog ⇄ blog.** Roundups link to every post they summarise; explainers link to the matching how-to.
6. **Docs → tools.** Docs category references link every tool; tool reference pages link the tool and related tools.
7. **Anchor text** describes the destination ("GST invoice generator", "remove location from photos"), never "click here". No exact-match anchor stuffing: vary it naturally.
8. **No links to non-existent pages.** `scripts/validate-blog.mjs` rejects unknown tools, presets, guides, posts and tags. Variant ids are not tool ids: `relatedTools` must hold tool ids only.

Recommended next step (not yet built): tool pages should show 2–3 related blog posts (reverse of `relatedTools`), closing the tools → blog loop.

## 5. Titles, descriptions and headings

- `<title>` ≤ 60 characters including " | KissThePDF", which `fullTitle()` appends only when it fits. Tool pattern: "{Task} Online Free – No Upload" or "{Task} – Free, No Sign-Up". Blog `seoTitle` ≤ 57 characters without the site name.
- Meta description 140–160 characters (hard limit, `DESCRIPTION_MAX` in `src/lib/seo.ts`). Authoring target 140–158 for blog posts, guides and static pages. Include the primary keyword once and the promise (free, in your browser, no upload).
- One H1 per page containing the primary keyword. Tool H1 = `seoH1`. Blog H1 = `title`.
- The primary keyword appears in the first paragraph (tool `introParagraph`, blog `summary`).
- Titles, descriptions and H1s are unique across all indexable pages (checked by `scripts/check-seo-data.mjs`).
- Localized pages (`/hi`, `/pt`, translated tools) carry their own title, description and H1 from `src/i18n/messages/*`.

## 6. Structured data per page type

All JSON-LD is serialised with `jsonLd()` from `src/lib/json-ld.ts` (or `<JsonLd>`), which escapes `<` so copy containing `</script>` cannot break the page.

| Page | Schema |
|---|---|
| Every page | `WebSite` (with `SearchAction`) and `Organization` from the root layout |
| Home | `SoftwareApplication`/`WebApplication`, `FAQPage` (home FAQ) |
| Localized home | `WebSite` with `inLanguage` |
| Tool and preset | `SoftwareApplication`/`WebApplication` with a free `Offer`, `BreadcrumbList`, `FAQPage` (own or guide FAQs), `HowTo` when the definition has steps |
| Category hub | `CollectionPage` with an `ItemList` of its tools, `BreadcrumbList` |
| Blog index | `Blog` with `BlogPosting` items |
| Blog post | `BlogPosting`, `BreadcrumbList`, `FAQPage` |
| Guide | `Article`, `BreadcrumbList`, `FAQPage` |
| Docs | `BreadcrumbList`; `/docs/faq` adds `FAQPage` |

FAQ answers in JSON-LD must match visible text and be self-contained. Never mark up content the page does not show.

## 7. Indexation, canonicals and hreflang

- Every page has a self-referencing absolute canonical on `https://www.kissthepdf.space` (`pageMetadata()`).
- `noindex, follow`: blog tag pages with fewer than 3 posts; `/docs/tools/<tool>` without reference data (`src/content/tool-docs/data/<id>.json` with `index: true`); `/docs/tools/<category>` until one of its tools has reference data. These pages stay out of the sitemap.
- hreflang: the home page and translated tool pages list `en`, `hi`, `pt` and `x-default` (see `languageAlternates`). Untranslated pages have no alternates. Blog, guides and docs are English only.
- `sitemap.xml` lists only indexable pages: home and locales, hubs, tools, presets, use-case pages, guides, posts (with cover images), indexable tags, docs with real content, comparisons.
- `robots.txt` allows everything except `/api/`, names AI crawlers explicitly and points to the sitemap.
- `llms.txt` (summary, every tool by category, presets by category, guides, posts) and `llms-full.txt` (full catalogue) are generated from the same registry, so they never go stale.
- Removed routes get permanent redirects in `next.config.ts` (e.g. `/tools/ai` → `/ai-tools`).

## 8. Content rules (blog and guides)

- One real search query per post; quick answer (40–70 words) at the top; 900–1,600 words; ≥ 4 sections and ≥ 3 FAQs.
- Accurate facts only: no invented statistics, quotes or studies. Jurisdiction-dependent facts (GST rates, e-invoicing thresholds, CGPA formulas) are stated as "check the official source" with a link to it. Use "as of 2026" sparingly.
- Describe a KissThePDF tool only as its code behaves (read the definition and component first).
- Fair comparisons: say when another product is the better choice.
- No hashtags, emojis or keyword stuffing; no copied text.
- Tags come from the list in `scripts/validate-blog.mjs`; a tag page is indexed once it has 3 posts.

## 9. Checks

| Command | What it checks | When |
|---|---|---|
| `node scripts/check-seo-data.mjs` | Source-level: title/description lengths, duplicates, missing H1/intro/how-to/FAQs, unknown related tools — for tools, presets, posts, guides, hubs and static pages | Before every commit that touches SEO copy or a toolset |
| `node --experimental-strip-types --no-warnings scripts/validate-blog.mjs` | Blog fields, lengths, tags, links, word counts | After editing posts |
| `node scripts/validate-guides.mjs` | Guides | After editing guides |
| `node scripts/check-tool-docs.mjs` | Tool reference data and its sources | After editing tool docs or moving tool code |
| `npx vitest run src/config/seo` | Tool metadata and related-tool rules | CI |
| `npm run build` → `scripts/validate-seo.mjs` | The built HTML: titles, descriptions, canonicals, OG/Twitter, JSON-LD, sitemap consistency | Every build (`postbuild`) |

## 10. Priorities

**P0 (now)**
- Keep every build green on `validate-seo.mjs`; run `check-seo-data.mjs` in review.
- Fix the definition-level issues in section 11.
- Submit the new sitemap in Search Console and Bing Webmaster Tools; IndexNow is wired at `/api/indexnow`.

**P1 (next 4–6 weeks)**
- Write tool reference data (`src/content/tool-docs/data/*.json`) for the highest-traffic new tools (invoice, GST, JSON formatter, free fonts, EMI, QR code) so their `/docs/tools/*` pages become indexable.
- Add how-to steps and FAQs to the PDF tools that have neither a definition how-to nor a guide (section 11).
- Show related blog posts on tool pages.
- Guides for the top non-PDF tools (they exist only for PDF tools today).

**P2 (ongoing)**
- Use Search Console queries to add presets where a tool ranks on page 2 for a specific variant.
- Refresh posts that mention dated facts (GST rates, NIST guidance, OS menus) every six months; set `updated`.
- Translate the top non-PDF tools into Hindi and Portuguese once English pages have impressions.

## 11. Open definition-level issues (for toolset owners)

Found by `node scripts/check-seo-data.mjs --warn` on 2026-12-02. Toolset files are owned by their tool agents, so these were not edited here.

1. **`relatedTools` lists preset ids, which are silently dropped.** Replace with tool ids (`invoice-generator`, `qr-code-generator`) or remove:
   - `receipt-generator`: `upi-qr-code-generator` → `qr-code-generator`
   - `credit-note-generator`, `gst-calculator`: `gst-invoice-generator` → `invoice-generator`
   - presets `vat-calculator`, `sales-tax-calculator`: `gst-invoice-generator` → `invoice-generator`
2. **PDF tools with no how-to steps and no FAQs** (neither in the definition nor from a guide), so they emit no `HowTo` or `FAQPage`: run the checker for the current list (about 50 tools across Pages, Convert, Edit, Forms, Enhancement, Reading and Security, e.g. `/rotate-pdf`, `/page-numbers`, `/pdf-reader`).
3. **Description length.** The toolset brief allowed 140–160 characters while the validators allowed 158; about 100 new tools and presets use 159–160. The site rule is now 140–160 everywhere it is enforced (`src/lib/seo.ts`, `scripts/validate-seo.mjs`); `DEVELOPMENT.md` still says 158 and should be updated with it.
