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

CI (`.github/workflows/ci.yml`) runs the typecheck, lint, unit tests, the guide and use-case validators, and a production build on every pull request and on every push to `main`.

## Coding Conventions

*   **TypeScript**: This project uses TypeScript strictly. Avoid using `any`; define proper interfaces or types for your data.
*   **Components**: Keep components small and reusable. Use functional components and React hooks.
*   **Styling**: Use Tailwind CSS for styling. Avoid writing custom CSS unless absolutely necessary. Keep class lists organized.
*   **Server vs. Client Components**: By default, Next.js App Router uses Server Components. Only add `"use client"` at the top of a file when the component requires interactivity (e.g., `useState`, `onClick`, browser APIs).
*   **Directory Structure**: Adhere to the established structure (see `ARCHITECTURE.md`).

## State Management

For the initial phases, we rely on local React state (`useState`, `useReducer`) and React Context if necessary. Do not introduce heavy global state management libraries (like Redux) unless the complexity of the application genuinely requires it.

## SEO metadata

Every page builds its `<title>`, meta description, canonical, Open Graph and Twitter tags through `pageMetadata()` in `src/lib/seo.ts`, so they cannot drift apart.

- **Tool pages:** copy lives in `src/config/seo/tool-metadata.data.ts`, one entry per tool id: title (`{Action} Online Free – No Upload`), description, H1, primary keyword, three secondary keywords and a lead sentence. It is applied to every tool in `src/config/tools.ts`. A tool without an entry keeps the SEO fields from its own definition.
- **Static, docs and category pages:** `src/config/seo/pages.ts`.
- **Blog and guides:** the `seoTitle` and `description` of each post or guide.

Rules, enforced on the built HTML by `scripts/validate-seo.mjs` (runs after every `npm run build`):

- title at most 60 characters (the site name is appended only when it fits), unique
- description 140–158 characters, unique
- absolute, self-referencing canonical on `https://www.kissthepdf.space`
- Open Graph and Twitter title and description match the page's
- JSON-LD on every page, with a `BreadcrumbList` everywhere except the home page, `SoftwareApplication` on tool pages and `Article` or `BlogPosting` on guides and posts
- the sitemap lists exactly the indexable pages

```bash
npm run build        # fails if any indexable page breaks a rule
npm run seo:check    # re-run the check on the last build
SEO_CHECK=warn npm run build   # report problems without failing
node scripts/validate-seo.mjs --warn --csv reports/seo/after.csv   # one row per URL
node scripts/seo-compare.mjs reports/seo/before.csv reports/seo/after.csv reports/seo/before-after.csv
```
