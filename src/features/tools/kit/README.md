# Non-PDF tools: how to build one

KissThePDF now has six non-PDF families: **Design, Developer, Data, Business,
Utilities**, plus general **Security** tools (which join the PDF Security
category). They follow the same rules as the PDF tools
(`src/features/tools/README.md`): everything runs in the browser, nothing is
uploaded, errors are actionable, and the UI uses the site's visual language.

Working examples to copy — read them first:

| Shell | Example | Files |
|---|---|---|
| `TextTransformTool` (text in → text out) | JSON Formatter | `developer/JsonFormatter.tsx`, `developer/json-core.ts`, `config/toolsets/developer.ts` |
| `CalculatorTool` (fields → results) | EMI Calculator | `utilities/EmiCalculator.tsx`, `config/toolsets/utilities.ts` |
| `GeneratorTool` (options → values) | Password Generator | `secure/PasswordGenerator.tsx`, `secure/random.ts`, `config/toolsets/security.ts` |
| `PreviewTool` (controls → preview → code) | CSS Gradient Generator | `design/GradientGenerator.tsx`, `config/toolsets/design.ts` |
| Variant page (preset of a tool) | `/json-minifier` | `config/toolsets/developer.variants.ts` |

## Anatomy of a tool

1. **Component** — `src/features/tools/<folder>/<Name>.tsx`, `"use client"`,
   default export. Put pure logic in a sibling `.ts` file and unit-test it in
   `<name>.test.ts` (vitest). A component may take serialisable props
   (string/number/boolean) — that's how variant pages preset it.
2. **Registry** — add `"tool-id": () => import("./Name")` to the folder's
   `registry.ts`.
3. **Definition** — add a `ToolDefinition` to your `src/config/toolsets/*.ts`
   (full SEO copy, see below). `id` = URL slug = registry key; `href: "/<id>"`.
4. **Variants (optional)** — for a distinct, high-volume search phrase that is
   the same tool in a different mode (base64-decode, camel-case, length
   converter…), add a `ToolVariant` to your `*.variants.ts` instead of a new
   component. The base component must accept the preset as a prop.

Ids must be unique across the whole site: check `src/config/tools.ts` and all
toolsets before choosing one. Prefer the slug people search for
(`/json-to-csv`, `/emi-calculator`, `/qr-code-generator`).

## The kit (`src/features/tools/kit/`)

- `ui.tsx`: `Workbench`, `Panel` (titled card with actions), `CopyButton`,
  `DownloadButton`, `downloadFile`, `CodeOutput`, `ResultHero`, `StatGrid`,
  `BreakdownBar`, `DataTable` (scroll + CSV export), `Chip`.
- `format.ts`: `num`, `money`, `pct`, `bytes`, `duration`, `isoDate`,
  `longDate`, `defaultCurrency` (from the visitor's locale), `CURRENCIES`.
  Always format numbers with these (Indian visitors get 1,00,000 automatically).
- `TextTransformTool`: live transform (sync or async; throw `Error` with a
  helpful message for invalid input), options row, sample, open file, swap,
  download, stats, custom output renderer.
- `CalculatorTool`: field schema (`number`, `select`, `segmented`, `date`,
  `time`, `text`, `toggle`, `currency`) + pure `compute(v)` returning
  `primary`, `items`, `breakdown`, `table`, `notes` or `error`.
- `GeneratorTool`: `generate` (useCallback over options), options, per-row
  copy, copy all, download, `renderItem`, `aside`.
- `PreviewTool`: controls, live preview node, tabbed code outputs.
- Form inputs: `Field`, `TextInput`, `TextArea`, `NumberInput`, `Select`,
  `ColorInput`, `Checkbox`, `RangeInput`, `Notice`, `PrimaryButton`,
  `SecondaryButton` from `@/features/tools/core/ui`; `SegmentedControl` from
  `@/features/pdf/components/shared/SegmentedControl`; `FileDropZone` from
  `@/features/tools/core/FileDropZone` for file input.
- CSS helpers: `kp-scroll` (thin scrollbar), `kp-checker` (transparency grid),
  `kp-card`, `kp-tile`, `shadow-chunky(-sm|-lg)`, colours `ink`, `ink-soft`,
  `ink-muted`, `cream`, `paper`, `violet`, `butter`, `mint`, `coral`, `sky`,
  `lilac`, `pink`, `peach`, `teal`, `lime`, `stone`, `rose`, `cobalt`, `sand`
  (each with `-soft`).

Not every tool fits a shell (CSV studio, invoice builder, QR scanner, timers,
favicon generator…). Build those by hand from the same pieces so they look
like siblings: white `Panel`s with ink borders on the cream canvas, a violet
primary action, mono labels.

## Quality bar ("up to the mark")

- **Better than the reference, not a copy.** Cover the obvious options a
  power user expects (formats, modes, presets), sensible defaults, a Sample
  button where input is text, instant results, copy/download everywhere a
  result exists.
- **Correct.** Edge cases handled (empty, huge, unicode/emoji, negative,
  zero, invalid). Pure logic unit-tested with real expected values (known
  hashes, RFC test vectors, known loan schedules…).
- **Honest.** If something can't be done in a browser, say so in the UI. No
  fake results. No network requests (no third-party APIs, no CDNs, no
  analytics). Libraries must be bundled npm packages, imported dynamically
  inside the tool if large.
- **Fits the editor screen.** The tool canvas is ~1100px wide; on desktop the
  page itself should not scroll — long output scrolls inside its panel. On
  mobile (390px) everything stacks and nothing overflows sideways.
- **Accessible.** Every input has a label (`Field` + `htmlFor`/`id`), icon
  buttons have `aria-label`, results that change use readable text.
- **Text in English**, plain and specific. No emoji. No hype ("blazingly",
  "revolutionary"). British/US spelling: follow the surrounding file.

## SEO copy (every definition and variant)

The page renders `seoH1` as the H1, the about drawer from `introParagraph`,
`howTo` and `faqs`, and emits SoftwareApplication, BreadcrumbList, HowTo and
FAQPage JSON-LD from them. Write them for people, matching real searches:

- `seoTitle`: ≤ 48 characters (the site appends " | KissThePDF"). Lead with
  the main keyword; add a qualifier people search ("Online", "Free",
  "No Upload", a year only if it's evergreen-safe — don't).
- `seoDescription`: 140–160 characters, includes the main keyword once, says
  what you get and that it's free/private.
- `keywords`: 6–10 real search phrases (head term, "… online", "… free",
  long-tail questions, common misspellings only if genuinely common).
- `seoH1`: the main keyword as people say it.
- `seoH2s`: `["How to …", "Frequently Asked Questions", "Related Tools"]`.
- `introParagraph`: 130–200 words, unique per page (never templated with
  only the name swapped). What it does, who it's for, what's special (options,
  formats, accuracy), and that it runs locally. Concrete, no fluff.
- `howTo`: 3–4 steps that match the actual UI labels.
- `faqs`: 4–6 real "People also ask" questions with direct, correct answers
  (include the formula/standard where relevant). Links in answers use
  `[Text](/tool-id)` to existing tools only.
- `relatedTools`: 3–5 existing tool ids, mixing categories where it helps.
- `icon`: a lucide-react icon name that exists (check with
  `node -e "console.log(!!require('lucide-react').IconName)"`).
- Never copy wording from other websites. No hashtags in page copy.

## Ownership while several agents work in parallel

Each builder owns **only** its folder under `src/features/tools/`, its
`src/config/toolsets/<file>.ts` and its `<file>.variants.ts`. Everything else
(kit, core, types, root registries, globals.css, package.json, other
categories) is read-only. Need a kit change or a new npm package? Work around
it locally and list the request in your final report. Dependencies already
installed: yaml, sql-formatter, papaparse, exifr, jsqr, jsbarcode, qrcode,
cronstrue, cron-parser, js-beautify, svgo, @faker-js/faker, bowser, diff,
jsonpath-plus, js-md5, bcryptjs, culori, pdf-lib, @pdf-lib/fontkit, jszip.
Fonts with ₹/€ for PDFs: `/fonts/NotoSans-Regular.ttf`, `/fonts/NotoSans-Bold.ttf`.

## Checks before you report

```bash
npx tsc --noEmit -p . 2>&1 | grep -E "<your folder>|toolsets/<your file>"   # must be empty
npx eslint src/features/tools/<folder> src/config/toolsets/<file>*.ts        # must be clean
npx vitest run src/features/tools/<folder>                                    # must pass
```

A dev server usually runs at http://localhost:3000 — open your pages (e.g.
with Playwright at
`/Users/abhijain/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs`)
to confirm they render with no console errors and fit 1440×900 and 390×844.
Don't run `next build` (other agents are editing in parallel).
