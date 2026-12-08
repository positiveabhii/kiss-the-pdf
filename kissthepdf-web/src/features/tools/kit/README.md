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
  inside the tool if large. (The single exception, P2P File Transfer, is
  described under hard rule 1 in `src/features/tools/README.md`.)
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
- `seoDescription`: 110–140 characters, includes the main keyword once, leads
  with the page's unique benefit, says what you get and that it's free/private.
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

Open your pages on the dev server (http://localhost:3000), by hand or with
Playwright (`npx playwright install chromium` once; `scripts/proof/lib/playwright.mjs`
loads it), to confirm they render with no console errors and fit 1440×900 and
390×844. If several people or agents are editing in parallel, skip `next build`
locally and let CI run it.

## AI assist (`src/features/tools/ai-kit/`)

AI on KissThePDF is **bring your own key** and **optional**. The user connects
a provider once in the global AI settings (header, sidebar and tool bar
"AI" button; `openAiSettings()` opens it from code): Anthropic Claude,
OpenAI, Google Gemini, DeepSeek, OpenRouter, or any OpenAI-compatible
endpoint (Groq, Together, Mistral, local Ollama / LM Studio). Requests go
from the browser straight to that provider; there is no KissThePDF server.
Every tool must work exactly as before without a key.

A tool adds AI with one component and one or more **actions**:

```tsx
import { AiAssist } from "../ai-kit/AiAssist";
import { asObject, asString, dataBlock, defineAiAction, AiInputError, optString } from "../ai-kit/core";

// Pure, tested logic lives next to the tool (regex-ai.ts):
export const writeRegex = (setPattern: (p: string, flags: string) => void) =>
  defineAiAction({
    id: "write",
    label: "Write regex",
    description: "Describe what to match; you get a pattern you can test right here.",
    input: { label: "Describe the pattern", required: true, examples: ["Indian mobile numbers", "Dates like 2026-12-02"] },
    system: "You write JavaScript regular expressions. Prefer clear, linear-time patterns.",
    prompt: (input) => `Write a regex for: ${input}`,
    output: {
      schema: { type: "object", properties: { pattern: { type: "string" }, flags: { type: "string" }, explanation: { type: "string" } }, required: ["pattern"] },
      parse: (v) => {
        const o = asObject(v);
        return { pattern: asString(o.pattern, "a pattern"), flags: optString(o.flags), explanation: optString(o.explanation) };
      },
    },
    apply: (r) => setPattern(r.pattern, r.flags),
    applyLabel: "Use this regex",
    render: (r) => <code>/{r.pattern}/{r.flags}</code>,
  });

// In the component, next to the tool's own actions:
<AiAssist actions={[writeRegex(setPattern), explainRegex(pattern)]} />;
```

What `AiAssist` gives you: the "AI" button (lucide `Sparkles`, no emoji), a
side panel with the actions, an instruction box with examples, a token and
cost hint before sending, streaming output, Stop, Apply / Copy / Discard,
and errors a person can act on (no key → "Open AI settings"; rejected key,
quota, retired model and unreachable endpoint are explained). Structured
actions stream silently and show the parsed result.

Rules:

1. **Only where it genuinely helps**, and never for secrets (passwords, keys,
   tokens, TOTP, hashes, encryption). Record the decision for every tool in
   `ai-kit/coverage.ts`; `coverage.test.ts` checks that each tool listed with
   AI really renders `AiAssist`.
2. **Send only what the action needs.** Build the prompt from the tool's
   current state, wrapping user content in `dataBlock(label, text)` (it is
   capped at 60k characters with a visible note). Throw `AiInputError("Paste
   some SQL first")` from `prompt` when there is nothing to work on: nothing
   is sent and the message is shown.
3. **Structured output**: `output.schema` is a JSON Schema whose root is an
   object (`{ type: "object", … }`); `parse` must validate with the helpers
   (`asObject`, `asString`, `optString`, `asNumber`, `optNumber`, `asArray`,
   `asStringArray`, `asEnum`) and never trust the shape. Bad replies become a
   clear "try again" error.
4. **Apply back into the tool** with `apply` (fill fields, replace text, add
   rows). Never apply automatically; the person clicks Apply. Destructive
   replacements should be undoable by the tool's own undo or by keeping the
   original visible.
5. **The deterministic path stays primary.** E.g. Redact runs its own pattern
   detection first; AI only adds candidates the person reviews.
6. **Test the logic, not the network.** Put `buildPrompt` / `parse` / action
   factories in a `.ts` file and test them with `runWithReply(action, reply,
   input)` from `ai-kit/test-utils.ts` (mocked provider stream), checking the
   prompt contains the tool state and the parsed value is right — including a
   malformed reply.
7. **Copy**: where AI changes what the page offers, add one sentence to
   `introParagraph` (stay within 130–200 words) and an FAQ like "Can AI help
   me write a regex?" that says it is optional, uses the visitor's own key and
   what is sent. Keep every existing SEO test passing.
