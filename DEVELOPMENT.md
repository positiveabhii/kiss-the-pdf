# Development Guide

This guide will help you set up your local development environment and understand our development conventions.

## Local Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

The application will be running at [http://localhost:3000](http://localhost:3000).

## Commands

*   `npm run dev`: Starts the Next.js development server.
*   `npm run build`: Creates an optimized production build.
*   `npm run start`: Starts a production server based on the build output.
*   `npm run lint`: Runs ESLint to check for code quality and formatting issues.
*   `npm test`: Runs the unit tests once.
*   `npm run test:watch`: Runs the unit tests in watch mode.

## Testing

Unit tests use [Vitest](https://vitest.dev/) and run in plain Node, with no browser or DOM.

```bash
npm test             # run every test once (what CI runs)
npm run test:watch   # re-run affected tests as you edit
npx vitest run src/features/tools/reading/ops/diff.test.ts   # run one file
```

*   **Where tests live**: next to the module they cover, as `<module>.test.ts` (for example `src/features/tools/organization/ops/ranges.ts` and `ranges.test.ts`). Vitest picks up every `src/**/*.test.ts` file; the `@/` import alias works in tests.
*   **What to test**: the pure logic in the `ops/` folders (page-range parsing, text diffing, text extraction, redaction geometry). Feed pdf.js-shaped data in as plain objects instead of loading real PDFs.
*   **Browser-only imports**: if a module imports something that needs a browser at the top level, replace it in the test with `vi.mock(...)` rather than changing the module.

CI (`.github/workflows/ci.yml`) runs the typecheck, lint, unit tests, the guide and blog validators, and a production build on every pull request and on every push to `main`.

## Coding Conventions

*   **TypeScript**: This project uses TypeScript strictly. Avoid using `any`; define proper interfaces or types for your data.
*   **Components**: Keep components small and reusable. Use functional components and React hooks.
*   **Styling**: Use Tailwind CSS for styling. Avoid writing custom CSS unless absolutely necessary. Keep class lists organized.
*   **Server vs. Client Components**: By default, Next.js App Router uses Server Components. Only add `"use client"` at the top of a file when the component requires interactivity (e.g., `useState`, `onClick`, browser APIs).
*   **Directory Structure**: Adhere to the established structure (see `ARCHITECTURE.md`).

## State Management

For the initial phases, we rely on local React state (`useState`, `useReducer`) and React Context if necessary. Do not introduce heavy global state management libraries (like Redux) unless the complexity of the application genuinely requires it.

## Localization

English is the default language and lives at the un-prefixed URLs (`/`, `/merge-pdf`). Translated pages live under a locale prefix: `/hi`, `/hi/merge-pdf`, `/pt`, `/pt/merge-pdf`. Currently: Hindi (`hi`) and Brazilian Portuguese (`pt`, language tag `pt-BR`).

What is translated: the app shell (sidebar, top bars, search, language switcher), the home page, the shared tool states (drop zone, processing, result panel, the standard single-PDF flow) and, for the tools listed in `TRANSLATED_TOOL_IDS`, the tool page copy (name, description, title, meta description, H1, intro, steps and FAQs). The options inside each individual tool, the tool directory (`/tools`), guides, blog and docs are English only. On a localized page, a link to a page without a translation goes to its English URL.

### Where things are

| File | What it holds |
| --- | --- |
| `src/i18n/locales.ts` | The locale list (`LOCALES`), the translated tool ids (`TRANSLATED_TOOL_IDS`) and the URL helpers (`localizePath`, `languageAlternates`). |
| `src/i18n/messages/en.ts` | The English UI strings: the source of truth for the message keys. English tool copy stays in `src/config/tools.ts`. |
| `src/i18n/messages/<code>.ts` | One file per language: `messages` (every key of `en.ts`) and `tools` (every id in `TRANSLATED_TOOL_IDS`). |
| `src/i18n/core.ts` | `t()` with `{placeholders}`, and the `I18n` object (`t`, `href`, `tool`, `toolName`). |
| `src/i18n/client.tsx` | `useI18n()` and `useAppPathname()` for client components. |
| `src/i18n/server.ts` | `loadLocale()`, `localizedMetadata()` and `localizeTool()` for pages. |
| `src/app/i18n/[lang]/` | The localized routes (layout, home, tool page). |

### Using strings in components

*   **Client components** call `const { t, href, tool } = useI18n()`. Without a provider this returns English, so the same component works on English pages unchanged. The provider is mounted only by `src/app/i18n/[lang]/layout.tsx`.
*   **Server components** take an `i18n` prop that defaults to English (`i18n = EN` from `@/i18n/core`); the localized page passes its own.
*   Add the English string to `en.ts` first, then use `t("your.key", { count })`. The English value must be exactly the text that was in the component, so English pages do not change.
*   Use `href("/merge-pdf")` for internal links and `tool(definition)` for a tool's name, description and link in the page's language.
*   Compare paths with `useAppPathname()` instead of `usePathname()`: it returns the English-equivalent path (`/merge-pdf` on `/hi/merge-pdf`).

### Adding a language

1.  Copy `src/i18n/messages/pt.ts` to `src/i18n/messages/<code>.ts` and translate every value. Keep the keys and the `{placeholders}` as they are. TypeScript reports any missing or extra key.
2.  Add one line to `LOCALES` in `src/i18n/locales.ts`:
    ```ts
    { code: "es", htmlLang: "es", ogLocale: "es_ES", label: "Español", load: () => import("./messages/es").then((m) => m.default) },
    ```

That is all: the routes, the rewrites, `<html lang>`, the canonical and `hreflang` tags, the sitemap entries and the language switcher are derived from that list. Restart `npm run dev` after editing `locales.ts`, because `next.config.ts` reads it.

Then check the result:

```bash
npx tsc --noEmit                 # every key present
npx vitest run src/i18n          # same placeholders, every tool translated, title and description lengths
```

Open `/<code>` and `/<code>/merge-pdf` at desktop and phone widths. Translations are often longer than English: a display headline must not contain a single word wider than its column. If the language uses a script the site fonts do not cover, add a fallback font in `src/app/i18n/[lang]/layout.tsx` and scope its CSS in `src/app/i18n/i18n.css`, as Hindi does with Noto Sans Devanagari.

Have a native speaker review a new language before it ships.

### Translating another tool

Add the tool's id to `TRANSLATED_TOOL_IDS` in `src/i18n/locales.ts`, then add its entry to the `tools` object of every `messages/<code>.ts`. The compiler lists the files that still miss it. The localized page, its `hreflang` tags (on the English page too) and its sitemap entries follow automatically.

### How the routing works

*   A root-level `[lang]` folder would collide with `src/app/(app)/[tool]`, so the localized pages live at the internal path `src/app/i18n/[lang]/…` and `next.config.ts` rewrites `/hi/…` and `/pt/…` onto it. The internal `/i18n/…` URLs redirect to the public ones.
*   Only translated pages exist under a locale (`generateStaticParams` with `dynamicParams = false`): `/hi/add-polygon` is a 404, not an English page at a Hindi URL.
*   `<html lang>` is set by `HtmlRoot` (`src/i18n/html-root.tsx`), which the root layout renders and which reads the route segment.
*   English URLs are never redirected by browser language. A visitor whose browser (or earlier choice, stored in the `kp-locale` cookie) prefers a supported language sees a dismissible note on English pages that have a translation.

## SEO metadata

Every page builds its `<title>`, meta description, canonical, Open Graph and Twitter tags through `pageMetadata()` in `src/lib/seo.ts`, so they cannot drift apart.

- **Tool pages:** copy lives in `src/config/seo/tool-metadata.data.ts`, one entry per tool id: title (`{Action} Online Free – No Upload`), description, H1, primary keyword, three secondary keywords and a lead sentence. It is applied to every tool in `src/config/tools.ts`. A tool without an entry keeps the SEO fields from its own definition.
- **Static, docs and category pages:** `src/config/seo/pages.ts`.
- **Blog and guides:** the `seoTitle` and `description` of each post or guide.
- **Hindi and Portuguese:** `seoTitle`, `seoDescription` and `h1` in `src/i18n/messages/`.

Rules, enforced on the built HTML by `scripts/validate-seo.mjs` (runs after every `npm run build`):

- title at most 60 characters (the site name is appended only when it fits), unique
- description 140–158 characters, unique
- absolute, self-referencing canonical on `https://www.kissthepdf.space`
- Open Graph and Twitter title and description match the page's
- JSON-LD on every page, with a `BreadcrumbList` everywhere except the home pages, `SoftwareApplication` on tool pages and `Article` or `BlogPosting` on guides and posts
- the sitemap lists exactly the indexable pages

```bash
npm run build        # fails if any indexable page breaks a rule
npm run seo:check    # re-run the check on the last build
SEO_CHECK=warn npm run build   # report problems without failing
node scripts/validate-seo.mjs --warn --csv reports/seo/after.csv   # one row per URL
node scripts/seo-compare.mjs reports/seo/before.csv reports/seo/after.csv reports/seo/before-after.csv
```
