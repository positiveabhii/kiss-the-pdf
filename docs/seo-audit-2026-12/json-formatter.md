# Page Audit: https://www.kissthepdf.space/json-formatter

Audit date: 2026-12-04. Method: raw HTML fetched with curl (HTTP 200, 261 KB, real page, not a bot challenge). Head tags, headings, JSON-LD and body text were read from that source. The live implementation was also read in the repository (read-only) to check factual claims. Competitors were fetched as raw HTML.

---

## Step 1: Page facts (from the raw HTML)

| Element | Value |
|---|---|
| Title tag | `JSON Formatter Online Free – No Upload \| KissThePDF` (51 chars) |
| Meta description | `Beautify, minify, and validate JSON, with errors pinpointed by line and column. Your data stays in your browser: no upload, no sign-up, no logging.` (147 chars, over the 140 target) |
| Canonical | `https://www.kissthepdf.space/json-formatter` (self, correct) |
| Meta robots | `index, follow` |
| OG / Twitter | Present. `og:type=website`, title and description mirror the head. `og:image` is the generic sitewide `/og.png` (1200x630), not a tool-specific image. |
| H1 | `JSON Formatter and Validator` |
| H2/H3 | H2 About JSON Formatter → H2 How to Format JSON (H3 x3 steps) → H2 Frequently Asked Questions (H3 x6) → **H2 "Compress a PDF to a specific size"** (wraps one link: JSON Minifier) → H2 Related Tools |
| JSON-LD (in raw HTML) | WebSite (+SearchAction), Organization (sameAs: personal LinkedIn/Instagram/GitHub), SoftwareApplication+WebApplication (price 0, `browserRequirements: "Requires JavaScript and WebAssembly enabled."`), BreadcrumbList (Home > Developer > JSON Formatter), HowTo (3 steps), FAQPage (6 Q&As) |
| Indexable copy | About 650 words in the whole `<body>` including nav. Editorial copy is about 480 words: one 190-word "About" paragraph, 3 how-to steps, 6 FAQs. |
| Where the copy sits | In `<aside id="tool-info" role="dialog" inert class="... translate-x-full">`: off-screen and `inert` until the user clicks "About this tool & FAQ". On mobile the button label is `hidden sm:inline`, so only an "i" icon shows. |
| Internal links in copy | 0 in-body contextual links. 1 variant link (JSON Minifier), 3 "Related Tools" links: **EMI Calculator, Password Generator, CSS Gradient Generator**. Plus sidebar nav (Base64 Encoder, Image to Base64, category hubs). |
| External links | 0, apart from Buy Me a Coffee |
| Author / byline / date | None on the page. No datePublished/dateModified in the schema. |
| Images | No content images in the server HTML. Tool UI renders client-side. Image dimensions and mobile rendering of the tool UI: not verifiable from fetch. |

**Implementation check (repo, read-only):** `src/features/tools/developer/json-core.ts` uses `JSON.parse` followed by `JSON.stringify`. I verified with Node that this round-trip changes data:
`{"id":12345678901234567890,"price":1.50,"n":1e3,"a":1,"a":2,"2":0,"1":0,"s":"é"}` → `{"1":0,"2":0,"id":12345678901234567000,"price":1.5,"n":1000,"a":2,"s":"é"}`.
That is precision loss on large integers, number normalisation, duplicate keys silently dropped, integer-like keys reordered without "Sort keys", and escapes decoded. The FAQ's "Both keep the data identical" is therefore **false for real-world payloads**, for example Twitter/Snowflake-style 64-bit IDs.

## Step 2: Primary keyword

**"json formatter"** is the primary keyword. It is the URL slug, the first words of the title and H1, and the first noun phrase of the About copy. "json validator" and "json beautifier" are secondary terms.

## Step 3: SERP research

Caveat: my search tool is not a direct Google SERP, so the exact Google ranking order is **not verifiable**. Two searches ("json formatter", "json formatter online") surfaced: jsonlint.com/json-formatter, jam.dev, geekflare, jsonformatter.curiousconcept.com, toptal, reqbin, jsoneditoronline.org, jsonlint.com, jsonformatter.org, static.app, freeformatter.com, codebeautify.org, jsonchecker.com, json-indent.com. The incumbents that recur across both queries and dominate this term are jsonformatter.org, jsonlint.com and jsonformatter.curiousconcept.com.

| Competitor | Fetched? | Title | Format | Approx. words | Notes |
|---|---|---|---|---|---|
| jsonformatter.org | Yes (raw HTML) | Best JSON Formatter and JSON Validator: Online JSON Formatter | Tool + feature list + FAQ | ~1,360 | Tree view, graph view, 2/3/4-space indent, JSON→XML/CSV/YAML, load from URL, save/share links, "screwdriver" fixer, print, localStorage. Tutorials linked (Python pretty print, create JSON file). No schema found in raw HTML. Weak prose ("95% of API Uses JSON"). |
| jsonlint.com/json-formatter (+ jsonlint.com home) | Yes (raw HTML) | JSON Formatter - Format & Beautify JSON Online \| JSONLint | Tool + structured explainer | ~610 (formatter page), ~1,220 (home) | Keyboard shortcuts, "JSON Formatter vs. Related Tools" **table**, "Formatting Does Not Change JSON Values" section, "What If the JSON Is Invalid?" (line+column, error codes, links to Repair and Error Analyzer), "Common Uses" list, tree viewer / JSONPath. Home adds JSON syntax rules, real parser error strings ("Expecting 'STRING'"), Windows newline caveat, named maintainer (Todd Garland), credits to Douglas Crockford and Zach Carter, open-source engine `@jsonlint/core` that "reports every error at once". Learn hub (JSON parse errors, JSONL/NDJSON, JSON.parse revivers). |
| jsonformatter.curiousconcept.com | **No**: HTTP 403/429 on curl and WebFetch | not verifiable | not verifiable | not verifiable | Coverage not verifiable, so it is not used for gap analysis. |
| freeformatter.com/json-formatter.html (substitute #3) | Yes (raw HTML) | JSON Formatter and Beautifier Online | Tool + short spec | ~950 incl. heavy nav (editorial ~100) | 1/2/3/4/6/8-space indent, input/output spec, "runs in your browser", WebApplication + BreadcrumbList schema. Thin copy; wins on domain age and breadth. |

---

## CONTENT IDENTITY

This is a **free, transactional utility page**: a programmatic tool page inside a ~480-tool template. It aims to get a developer to paste JSON now, return next time, and discover sibling tools. The reader is **most-aware**: they know they need a formatter and are choosing which one. The intent is transactional/utility. Success means ranking top 10 for "json formatter / json validator / format json online" and keeping a returning user (bookmarks, branded "kissthepdf json" searches). There is a structural mismatch. The page's strongest differentiator, privacy, can't be checked by the user (no explanation of *how* it's local, no offline proof). The indexable copy is locked in an `inert`, off-screen drawer. The template also injects a PDF heading and loan/password/gradient "related tools", which tell Google this is a generic PDF-site page, not a developer resource.

## COMPETITIVE POSITION

The page is **below the incumbents on every axis except privacy messaging and the optional BYO-key AI repair.** The leaders have 10-20 years of domain authority and links. KissThePDF's domain is young. The page cannot win on authority, so it must win on information gain and task completeness.

- **#1 thing competitors do better:** JSONLint wraps the formatter in a **topical cluster with named credibility**. That means a related-tools comparison table, links to Repair / Error Analyzer / Tree Viewer / JSONPath, a learn hub (parse errors, JSONL, JSON.parse), real parser error strings, a named maintainer and an open-source engine. The audited page has no in-body links and no named human.
- **#1 exploitable gap:** **Nobody in the fetched top results honestly explains when formatting silently changes your data.** Large integers above 2^53, duplicate keys and number normalisation all change on a `JSON.parse`/`stringify` round-trip. JSONLint even claims "Beautifying JSON changes whitespace, not the underlying ... numbers". KissThePDF has the same issue and could own this. Either fix it (lossless/big-number-safe parsing plus duplicate-key warnings) and document it, or document it with a warning. That would be genuine, linkable information gain on a SERP where every page says the same thing.

## SCORECARD

| Dimension | Score | Priority |
|---|---|---|
| 1. Information Gain & Originality | 3/10 | 🔴 |
| 2. Semantic Depth & Topical Completeness | 5/10 | 🟡 |
| 3. E-E-A-T Signals | 3/10 | 🔴 |
| 4. Structure, Readability & Time-to-Value | 5/10 | 🔴 |
| 5. Technical On-Page SEO | 6/10 | 🟡 |
| 6. Engagement, Distribution & Discoverability | 4/10 | 🟡 |
| 7. Conversion & Business Impact | 6/10 | 🟢 |
| **TOTAL** | **32/70** |  |

---

## DETAILED FINDINGS PER DIMENSION

### Dimension 1: Information Gain & Originality (3/10)

**Strengths**
- Privacy framing is concrete ("tokens, customer records and internal API payloads are never uploaded or logged"). Competitors say "runs in your browser" in one line. jsonformatter.org actually offers *public* save links, which is a privacy liability.
- The BYO-key AI repair/explain feature, which says exactly what is sent and to whom, is unique among the fetched competitors.
- "Sort keys makes two responses easy to compare" is a real use case.

**Problems**
- Everything else (indent options, minify, line/column errors, trailing commas/single quotes/comments) is present in JSONLint and jsonformatter.org, often in more depth. Nothing makes a developer think "I didn't know that."
- FAQ "What is the difference between beautify and minify?": "**Both keep the data identical.**" This is factually wrong for the implementation (see the Node test above). FAQ "Does sorting keys change my data? No" is also incomplete, because JS reorders integer-like keys (`"2"`, `"1"`) even *without* sorting.
- "Files of several megabytes format in a moment on a normal laptop" has no number, no test and no limit stated.
- The schema claims "Requires JavaScript and **WebAssembly**". The formatter uses plain `JSON.parse`, so this is sitewide boilerplate that is likely inaccurate here.

**Recommendations (non-obvious)**
1. Add a section "**When formatting changes your JSON (and how this tool handles it)**" with a 4-row table: 64-bit IDs (`12345678901234567890` → `12345678901234567000`), duplicate keys (last wins, silently), number normalisation (`1.50` → `1.5`, `1e3` → `1000`), escape decoding (`é` → `é`). Then **ship the fix**: a lossless parser or a big-number-safe reviver plus a duplicate-key warning. "The only formatter that won't corrupt your 64-bit IDs" is a quotable, backlinkable claim that no fetched competitor makes. Until it's fixed, say so honestly.
2. Publish a measured benchmark: "a 10 MB / 50 MB API dump formats in X ms in Chrome on an M-series MacBook, and the browser tab limit is roughly Y MB". That is a specific, original number.
3. Show the real error strings the tool emits, for example "Invalid JSON at line 3, column 5: Expected ',' or '}' after property value", with a fix for each. JSONLint does this for its parser. Doing it for V8/Firefox messages makes the page match error-message searches.

### Dimension 2: Semantic Depth & Topical Completeness (5/10)

**Strengths**
- Good predicates already present: indent, minify, validate, parse, escape, sort, alphabetize, repair.
- Entities named: trailing comma, single quotes, comments, unexpected token, .json file, API response, config file, log line, payload.

**Problems:** EAV density is low (only "2 spaces / 4 spaces / tabs" carry values). Competitor subtopics missing:
- **Tree view / collapsible viewer** (jsonformatter.org, JSONLint, codebeautify). There is no mention, and the tool appears not to offer one.
- **Load JSON from a URL / shareable link** (jsonformatter.org, JSONLint).
- **"Formatter vs related tools" comparison** (JSONLint table: Formatter / Pretty Print / Minifier / Repair).
- **JSON syntax rules / spec** (JSONLint home: double-quoted keys, no leading zeros, lowercase true/false/null, `application/json`, `.json`).
- **Keyboard shortcuts** (JSONLint).
- **Common uses list** (webhooks, package.json, fixtures, code-review diffs).
- **Conversions** to XML/CSV/YAML (jsonformatter.org). KissThePDF has sibling tools for these and should link them.
- **JSON5 / JSONC / NDJSON** distinctions (jsonformatter.org mentions JSON5, JSONLint mentions JSONC and has a JSONL guide).

**Recommendations:** see the Semantic Gap Analysis section below.

### Dimension 3: E-E-A-T Signals (3/10)

*Experience 2 · Expertise 5 · Authoritativeness 2 · Trust 4 (rubric loaded).*

- **Experience:** No first-person observations, no screenshots, no dates. The 30-second heuristic count is 0.
- **Expertise:** Mostly correct and plainly worded, but the "data identical" claim is a factual error a practitioner would catch.
- **Authoritativeness:** No byline. The Organization `sameAs` points to a personal Instagram, which is a weak entity signal for a developer tool. The page links to no cluster content (the guides were removed in recent commits). JSONLint names its maintainer, credits Douglas Crockford, and links an open-source engine on npm/GitHub.
- **Trust:** The privacy claim is strong but unverifiable by the user, and the site is closed source, so "view source" isn't available as proof. No last-updated date.

**Recommendations**
- Add a "How we know it's private" block: "Open DevTools → Network, paste JSON, click Format: zero requests are made. Works with Wi-Fi off once loaded." This is verifiable experience that doesn't need open source.
- Add a visible "Built and maintained by [name], last tested [date] in Chrome/Firefox/Safari" line, and add `dateModified` + `author`/`creator` to the WebApplication schema.
- Replace the Instagram `sameAs` with a GitHub/LinkedIn-only set, plus the site's /about and /contact.

### Dimension 4: Structure, Readability & Time-to-Value (5/10)

**Strengths:** The tool UI loads immediately (time-to-value for users is excellent). The FAQ answers are front-loaded and short. Sentences are active and plain.

**Problems**
- **The stray H2 "Compress a PDF to a specific size"** sits above a JSON Minifier link. It is a template bug in `src/components/tools/tool-page-view.tsx:219`, where the size-variants section heading is hard-coded. It also appears on /base64-encoder, so it is likely on every tool page with variants. It sends a contradictory topical signal in Group B (H2).
- **The About copy is a single 190-word paragraph.** It needs 3-4 paragraphs or bullets for screen reading.
- **All copy is inside an `inert`, off-screen drawer.** Google renders hidden content but may weight it lower. Users on mobile see only an unlabeled "i" icon.
- The duplicate "About JSON Formatter" appears as both the drawer title `<p>` and the H2.
- The H1 says "and Validator" but there is no validation-specific H2.

**Recommendations:** Render a short, *visible* 2-3 sentence intro plus the "When formatting changes your JSON" table below the tool, not in the drawer. Keep the FAQ in the drawer if the design demands it. Rename the variants H2 dynamically ("Other JSON tools" / `{baseTool} variants`).

### Dimension 5: Technical On-Page SEO (6/10)

*(POP hierarchy loaded: fix Group A, then B, then C/D.)*

- **Group A, title:** The keyword is included and 51 chars is fine. "Online Free – No Upload" is generic, and "Validator" (the secondary term that jsonformatter.org and JSONLint both carry in their titles) is missing. Competitor titles: "Best JSON Formatter and JSON Validator: Online JSON Formatter", "JSON Formatter - Format & Beautify JSON Online | JSONLint", "JSON Formatter and Beautifier Online". The repo config's `seoTitle` ("JSON Formatter & Validator Online (Free)") differs from the live title, so check which override wins.
- **Group A, body:** ~480 words of editorial, all in the drawer. It is thin against jsonformatter.org (~1,360) and JSONLint home (~1,220).
- **Group A, URL/H1:** Clean. `/json-formatter` and "JSON Formatter and Validator" are both good.
- **Group B, H2s:** "About JSON Formatter" is a wasted H2. "Compress a PDF to a specific size" is actively harmful. There is no H2 with "validator", "invalid JSON" or "beautify".
- **Group B, internal anchors:** Related Tools = EMI Calculator, Password Generator, CSS Gradient Generator. They are hard-coded in `developer.ts` (`relatedTools: ["emi-calculator","password-generator","gradient-generator"]`) and topically irrelevant. There are zero in-body contextual links. SearchPilot data favours in-body links.
- **Group C:** No bold or alt text worth noting.
- **Group D:** Meta description is 147 chars, slightly long, and good on CTR content. Schema is comprehensive. The HowTo and FAQPage rich results are both retired (Sept 2023 / May 2026), so they bring no SERP feature, only machine readability. The WebApplication `browserRequirements` claims WebAssembly, which is likely inaccurate for this tool.
- **Snippets / AI Overviews:** The FAQ answers are citable. The page lacks a one-sentence definition ("A JSON formatter is...") and a comparison table, which are the two formats AI Overviews lift most.

### Dimension 6: Engagement, Distribution & Discoverability (4/10)

- OG and Twitter tags are configured, but the **image is the generic sitewide `og.png`**. A JSON-specific card (before/after JSON) would earn clicks when shared in Slack/Discord/X.
- No tweetable stat yet. The 64-bit ID corruption demo would be one ("Most online JSON formatters silently turn 12345678901234567890 into 12345678901234567000").
- Discover is not relevant for a utility page.
- Behavioural: The tool itself should retain users well. Missing retention hooks that competitors have: tree view, URL load, keyboard shortcuts, shareable state. Irrelevant related tools (EMI Calculator) waste the next click.
- Mobile rendering of the tool UI: not verifiable from fetch.

### Dimension 7: Conversion & Business Impact (6/10)

The conversion is "use the tool, then come back". The value prop is clear in the H1 plus the tool tagline ("Runs in this browser · nothing uploaded"). There is no sign-up friction. Weak points: no "bookmark / install as app (PWA)" prompt despite a PWA component existing, and no next-step links to JSON→CSV/YAML, JSON Minifier, JWT decoder or Base64, which would deepen sessions. The Buy-me-a-coffee link is fine and unobtrusive.

---

## SEMANTIC GAP ANALYSIS

The content brief for what to add. Every item was seen in at least one fetched competitor unless marked "gap nobody covers".

| Missing node / subtopic | Seen in | What to add |
|---|---|---|
| Formatter vs Pretty Print vs Minifier vs Repair vs Validator | JSONLint table | 5-row table linking KissThePDF's own JSON Minifier, JSON→YAML/CSV, JWT decoder etc. |
| Tree view / collapse / expand nested values | jsonformatter.org, JSONLint | Either build it or link the site's JSON viewer if one exists. Mention it explicitly. |
| JSON syntax rules (double-quoted keys, no trailing commas, no comments, lowercase `true/false/null`, no leading zeros, `application/json`, `.json`) | JSONLint home | Compact "Valid JSON rules" checklist (EAV-dense) |
| Real error messages and fixes ("Unexpected token", "Expected ',' or '}'", "Unexpected end of JSON input") | JSONLint home ("Expecting 'STRING'") | Table: error text → likely cause → fix |
| JSON5 / JSONC / NDJSON vs strict JSON (RFC 8259 / ECMA-404) | jsonformatter.org (JSON5), JSONLint (JSONC, JSONL guide) | 3 sentences + what this tool accepts |
| Load from URL / share link | jsonformatter.org, JSONLint | Feature or explicit "not supported, by design (privacy)" |
| Keyboard shortcuts | JSONLint | List them if they exist |
| Common uses (webhooks, package.json, tsconfig, fixtures, code-review diffs) | JSONLint | 5-bullet list with internal links |
| **Data-changing edge cases: 2^53 integer precision, duplicate keys, number normalisation, key reordering** | **Gap nobody covers correctly** (JSONLint claims numbers are unchanged) | The flagship information-gain section, plus a product fix |
| Named maintainer, credits, verifiable engine | JSONLint | Byline + "how privacy is verifiable" block |

Predicates to add: *lint, pretty-print, collapse/expand, escape/unescape, serialize/deserialize, round-trip, diff, coerce, truncate (precision)*.
EAV values to add: `[Number.MAX_SAFE_INTEGER] [value] [9007199254740991]`, `[JSON spec] [standard] [RFC 8259 / ECMA-404]`, `[MIME type] [application/json]`, `[duplicate keys] [JSON.parse behaviour] [last value wins]`, `[indent options] [2, 4, tab, minify]`, `[benchmark] [10 MB] [X ms]`.

## TOP 5 QUICK WINS

1. **Fix the stray H2.** Change `"Compress a PDF to a specific size"` in `src/components/tools/tool-page-view.tsx:219` to a dynamic heading, e.g. `{toolConfig.name} variants` → "Other JSON tools". It affects /json-formatter, /base64-encoder and likely every tool with variants. Group B, sitewide, 1-line fix.
2. **Replace the related tools.** Change `relatedTools: ["emi-calculator","password-generator","gradient-generator"]` TO JSON-relevant siblings (JSON Minifier, JSON→CSV/YAML, JWT decoder, Base64, YAML formatter). Add 3-4 contextual in-body links in the About copy.
3. **Change the title.** FROM `JSON Formatter Online Free – No Upload | KissThePDF` (51) TO `JSON Formatter & Validator – Nothing Uploaded | KissThePDF` (58). This adds the secondary head term both incumbents carry and keeps the privacy hook.
4. **Correct the false FAQ line.** Change "Both keep the data identical." TO "Both keep the same values, with one caveat: like most browser formatters, integers above 9,007,199,254,740,991 lose precision and duplicate keys keep only the last value. Check 64-bit IDs before you reuse the output." (Or ship the fix and say so.)
5. **Trim the meta description.** FROM 147 chars TO `Paste JSON, get it indented or minified, and see the exact line and column of any error. Runs in your browser, so nothing is uploaded.` (134).

## TOP 5 STRATEGIC IMPROVEMENTS

1. **Ship lossless formatting and own the angle.** Use big-number-safe parsing (preserve number literals as written), warn on duplicate keys, and preserve original key order unless "Sort keys" is on. Document it with the before/after demo. That is information gain no fetched competitor has, and a shareable claim.
2. **Move indexable copy out of the inert drawer.** Render a visible intro, the "When formatting changes your JSON" table and the comparison table below the tool. Keep the long FAQ in the drawer if needed. Target ~1,000-1,200 words of genuinely dense copy.
3. **Build a small JSON cluster.** Restore a few focused guides (removed in recent commits): "JSON parse errors and fixes", "JSON vs JSON5 vs JSONC vs NDJSON", "Why your 64-bit IDs change in JavaScript". Interlink them with the formatter, minifier, YAML/CSV converters and JWT decoder. This mirrors JSONLint's learn hub, which is its authority moat.
4. **Add the tree view, URL-free share and keyboard shortcuts** (Cmd/Ctrl+Shift+F, Cmd/Ctrl+Enter). These are table-stakes features in the top results. Pair them with a privacy-preserving share (state in the URL hash, never sent to a server). That turns a weakness into a differentiator against jsonformatter.org's public save links.
5. **Make privacy verifiable and add a human.** Add a "Verify it yourself: DevTools → Network shows 0 requests; works offline" block, a published benchmark (MB → ms), a maintainer byline with last-tested date, `dateModified` and `creator` in the schema, and remove the inaccurate WebAssembly requirement.

## REWRITTEN ELEMENTS

- **Title tag (58 chars):** `JSON Formatter & Validator – Nothing Uploaded | KissThePDF`
  - Alt without brand (57): `JSON Formatter & Validator: Line/Column Errors, No Upload`
- **Meta description (134 chars):** `Paste JSON, get it indented or minified, and see the exact line and column of any error. Runs in your browser, so nothing is uploaded.`
- **H1 (26 chars):** `JSON Formatter & Validator`. Keep it close to the current one; the repo `seoH1` already says this.
- **Opening paragraph (visible, below the tool):**
  > A JSON formatter turns compact or messy JSON into indented, readable text, and a validator tells you exactly why invalid JSON fails to parse. Paste an API response, a webhook payload or a `package.json`, then pick 2 spaces, 4 spaces, tabs or minify. If something is broken, you get the line, the column and the reason (usually a trailing comma, a single quote or a comment, none of which strict JSON allows). Everything happens in this browser tab: open DevTools → Network and you'll see nothing is sent.
- **Factual-error fix (FAQ "beautify vs minify"):**
  > Beautify adds indentation and line breaks; minify strips optional whitespace for the smallest payload. Values stay the same with two exceptions shared by most browser-based formatters: integers larger than 9,007,199,254,740,991 (2^53 − 1) are rounded, and if an object repeats a key only the last value is kept. If your JSON carries 64-bit IDs, check them in the output.
- **Factual-error fix (FAQ "Does sorting keys change my data?"):**
  > No values change, and arrays keep their order. Note that keys that look like whole numbers ("1", "2") are always written first in ascending order, even with Sort keys off, because that is how JavaScript stores object keys.
- **Schema fix:** In the WebApplication node, change `browserRequirements` to `"Requires JavaScript."` and add `dateModified` and `creator`.

## Quality gate

- Competitors actually fetched and read: jsonformatter.org, jsonlint.com/json-formatter, jsonlint.com (home), freeformatter.com. jsonformatter.curiousconcept.com was **not verifiable** (403/429) and is not used for gap claims. Exact Google ranking order is **not verifiable** with the available search tool.
- Semantic gaps from the competitive analysis: 9 listed (comparison table, tree view, syntax rules, error-string table, JSON5/JSONC/NDJSON, URL load/share, shortcuts, common uses, data-changing edge cases).
- Non-obvious findings: the false "data identical" claim verified in Node against the live implementation, the sitewide hard-coded PDF H2, hard-coded irrelevant related tools, the inert-drawer copy, and the inaccurate WebAssembly schema claim.
