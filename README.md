<div align="center">
  <img src="public/PDF.png" alt="KissThePDF logo" width="96" />
  <h1>KissThePDF</h1>
  <p><strong>400 free PDF, business, developer and everyday tools that run in your browser.</strong><br/>
  Your files never leave your device: no upload, no sign-up, no watermark.</p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT licence" /></a>
    <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="Pull requests welcome" /></a>
    <a href="https://github.com/positiveabhii/kiss-the-pdf/actions/workflows/ci.yml"><img src="https://github.com/positiveabhii/kiss-the-pdf/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  </p>

  <p>
    <a href="https://www.kissthepdf.space"><strong>Open the app →</strong></a> ·
    <a href="https://www.kissthepdf.space/tools">All tools</a> ·
    <a href="CONTRIBUTING.md"><strong>Contribute</strong></a> ·
    <a href="https://github.com/positiveabhii/kiss-the-pdf/issues/new/choose">Report a bug or request a tool</a> ·
    <a href="https://www.kissthepdf.space/contact">Contact</a>
  </p>

  <a href="https://www.kissthepdf.space">
    <img src=".github/assets/home.png" alt="The KissThePDF home page: search 400 tools, drop a file, browse categories" width="100%" />
  </a>
</div>

---

## What it is

KissThePDF started as a privacy-first alternative to iLovePDF and grew into one toolbox for the small jobs people do every day: merge or compress a PDF, sign a form, make a GST invoice or a resume, format JSON, clean a CSV, download a free font, or copy a good Claude prompt.

Every tool processes files and text **in your browser** with JavaScript, Web Workers and WebAssembly. There is no processing backend, no database and no account. The only thing that ever leaves your device is an optional AI request, and only when you click it, from your browser straight to the AI provider you chose, using your own key.

**KissThePDF is open source under the MIT licence, and contributions are welcome.** Whether you fix a typo, make a tool faster or build a new one, see [Contributing](#contributing) below.

## Highlights

- **400 tools in 18 categories**, plus **338 preset pages** for common jobs (for example *Compress PDF to 100 KB* or *JSON minifier*).
- **A full PDF toolkit (112 tools):** merge, split, compress to an exact KB target, edit, annotate, sign, fill and build forms, redact, protect and unlock, OCR, PDF to Word, page numbers, watermarks, bookmarks and more.
- **Business documents:** GST invoices, receipts, quotations, purchase orders, credit notes and 30+ business and finance calculators, all exported as real PDFs.
- **Resume Maker:** 24 templates (5 ATS-safe), 15 example resumes, a built-in checker, and PDF or Word download.
- **Free font library:** 117 open-licensed font families, self-hosted, with previews, pairing and free alternatives to paid typefaces.
- **Claude prompt library:** 29 detailed, ready-to-use prompts for work, writing, study, business, coding and documents. Browse them as cards, fill in the blanks, copy, or open them straight in Claude.
- **Government exam and ID pages:** 14 tools preset to official Indian upload rules (NEET, JEE Main, CUET, GATE, IBPS, RRB and more). Each one quotes the official requirement word for word, with its source and the date it was last checked.
- **Optional AI on 89 tools**, using your own key: Claude, OpenAI, Gemini, DeepSeek, Mistral, Groq, OpenRouter, or Ollama running locally. AI is deliberately left off tools that handle secrets.
- **Built for speed:** an installable PWA, keyboard shortcuts (⌘K to search, ⌘O to open a file, ⌘V to paste), recent tools and favorites stored locally, and light and dark themes.

<table>
  <tr>
    <td width="33%"><img src=".github/assets/tool.png" alt="Compress PDF: pick a quality level or an exact target size" /></td>
    <td width="33%"><img src=".github/assets/resume.png" alt="Resume Maker with a live preview" /></td>
    <td width="33%"><img src=".github/assets/prompts.png" alt="Claude prompt library shown as cards" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Compress PDF</sub></td>
    <td align="center"><sub>Resume Maker</sub></td>
    <td align="center"><sub>Claude prompts</sub></td>
  </tr>
</table>

## What's inside

| Category | Tools | Examples |
| --- | ---: | --- |
| Organize PDFs | 10 | Merge, split, extract, delete and reorder pages |
| Page tools | 20 | Rotate, crop, resize, A4/Letter, margins, remove blank pages |
| Convert | 19 | JPG/PNG/WebP to PDF, PDF to images, OCR PDF, PDF to Word |
| Edit & annotate | 18 | Edit PDF, add text and images, draw, highlight, comments, whiteout |
| PDF security | 12 | Protect, unlock, permissions, redact, repair |
| Forms & sign | 13 | Fill forms, add fields, draw or upload a signature, flatten, metadata |
| Enhance | 9 | Page numbers, header and footer, watermark, bookmarks, table of contents |
| Read & compress | 11 | Compress PDF, reader, presentation mode, compare, chat with or summarize a PDF |
| File & privacy | 19 | Password and key generators, file encryption, 2FA codes, EXIF remover, checksums |
| Design tools | 40 | Gradients, palettes, contrast checker, shadows, SVG tools, favicons |
| Developer tools | 65 | JSON formatter, Base64, regex tester and library, JWT, diff, UUID, hashes |
| Data & CSV | 26 | CSV viewer and cleaner, charts, CSV/JSON/SQL converters, mock data |
| Business | 44 | Invoice, receipt and quotation makers, Resume Maker, GST, margin and SIP calculators |
| Everyday utilities | 58 | EMI, unit converter, BMI, age, CGPA, QR codes, timers |
| Font tools | 5 | Free fonts, premium font alternatives, font pairing, fancy text, TTF to WOFF |
| Text tools | 18 | Text cleaner, sort lines, find and replace, Markdown editor, Markdown to PDF |
| Social media tools | 12 | Image resizer, post maker, captions, hashtags, thread splitter, bio generator |
| Claude prompts | 29 prompts | Tailor a resume, review a contract, debug an error, build a study plan |

## How privacy works

- **Local processing.** PDFs are read and written with `pdf-lib`, `pdfjs-dist`, `qpdf` (WebAssembly) and `tesseract.js` in the browser. Heavy work runs in Web Workers so the page stays responsive.
- **Nothing to store.** There is no database and no user accounts. Recent tools, favorites, saved business details and AI keys live in your browser's own storage.
- **AI is opt-in.** AI actions run only when you click one, sending what that action needs from your browser to the provider you picked. KissThePDF has no AI server in between.
- **Strict headers.** The site ships a Content Security Policy and other security headers. See [SECURITY.md](SECURITY.md) and the [security page](https://www.kissthepdf.space/security).

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack) and React 19
- TypeScript (strict) and Tailwind CSS v4
- `pdf-lib`, `pdfjs-dist`, `@neslinesli93/qpdf-wasm`, `tesseract.js`, `docx`
- Vitest for unit tests and Playwright for the proof screenshots and benchmarks
- Every tool, preset and category page is prerendered at build time with its own metadata and JSON-LD; the only server route is an IndexNow ping for search engines

## Project structure

```text
src/
  app/                  Routes: home, /[tool], /tools/[category], /ai-tools, legal pages, sitemap
  config/               Tool definitions (tools.ts, toolsets/*), categories, presets, SEO copy
  features/tools/       Each tool's UI and logic, grouped by area, with a registry per folder
    kit/, core/         Shared tool UI (panels, drop zones, results, templates)
    ai-kit/             Bring-your-own-key AI: providers, settings, coverage
    prompts/            Claude prompt library data, cards and fill-in page
  components/           Layout (sidebar, search), home page, tool page chrome
  content/              Use-case data (exam and ID pages) and proof corpus
scripts/                SEO and data validators, tool dates, a11y check, proof harness
```

A tool is a definition in `src/config/toolsets/*.ts` plus a lazily loaded component registered in `src/features/tools/<area>/registry.ts`. See [ARCHITECTURE.md](ARCHITECTURE.md) and [DEVELOPMENT.md](DEVELOPMENT.md).

## Local development

Requires Node.js 20 or newer. Run these from the repo root.

```bash
cd kiss-the-pdf
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build; validates the exam pages first and checks the SEO of every built page afterwards |
| `npm test` | Unit tests (about 4,400, Vitest) |
| `npm run lint` | ESLint |
| `npm run seo:check` | Titles, descriptions, canonicals, JSON-LD and sitemap on the built HTML |
| `npm run check:use-cases` | The exam and ID page records: official sources, duplicate titles, presets |
| `npm run a11y` | Accessibility checks |
| `npm run proof` | Regenerates the measured benchmarks and screenshots shown on tool pages |

### Self-hosting

The site is not a static export: it runs as a Node server, which applies the security headers, redirects and the IndexNow route. Node.js 20.9 or newer, no database, no API keys.

```bash
npm install
npm run build
npm run start        # http://localhost:3000
```

Set `NEXT_PUBLIC_SITE_URL` to your own domain. The post-build SEO check expects the kissthepdf.space canonical, so on another domain build with `SEO_CHECK=warn npm run build`. Offline mode (the service worker) is only active in production builds. More at [kissthepdf.space/open-source](https://www.kissthepdf.space/open-source).

## Contributing

KissThePDF is built in the open and needs more hands. Ways to help, from a five-minute fix to a whole tool:

- **Report a bug or a wrong result.** [Open an issue](https://github.com/positiveabhii/kiss-the-pdf/issues/new/choose): there are templates for bugs, new tools, performance and UI problems.
- **Pick up an issue.** Look for issues labelled `good first issue` or `help wanted`, and comment before you start so work isn't duplicated.
- **Build a tool people are missing.** Each tool is one component, one registry line and one definition; the guides walk you through it.
- **Add a Claude prompt**, improve accessibility, speed up big files, or tighten the copy.

Everything you need is in **[CONTRIBUTING.md](CONTRIBUTING.md)**: setup in three commands, the privacy rules every change keeps, how to add a tool or a prompt, and the checks CI runs. New contributors are very welcome.

## Contributors

KissThePDF is better because of the people who have given their time to it. Thank you! 💛

<!-- Avatars are the local copies written by `npm run contributors` (public/contributors/). Add a new contributor here and in the list below. -->
<a href="https://github.com/positiveabhii"><img src="public/contributors/positiveabhii.png" width="64" height="64" alt="Abhi Jain" /></a>
<a href="https://github.com/zer0sh"><img src="public/contributors/zer0sh.png" width="64" height="64" alt="Steven ML" /></a>
<a href="https://github.com/TariQMah"><img src="public/contributors/tariqmah.png" width="64" height="64" alt="Tariq Mahmood" /></a>
<a href="https://github.com/AmmarBasha2011"><img src="public/contributors/ammarbasha2011.png" width="64" height="64" alt="Ammar Elkhateeb" /></a>
<a href="https://github.com/Valexander7"><img src="public/contributors/valexander7.png" width="64" height="64" alt="Valexander7" /></a>
<a href="https://github.com/RavikantBedi"><img src="public/contributors/ravikantbedi.png" width="64" height="64" alt="Ravikant Bedi" /></a>
<a href="https://github.com/AnshikaGupta1602"><img src="public/contributors/anshikagupta1602.png" width="64" height="64" alt="Anshika gupta" /></a>
<a href="https://github.com/mradityasonicse"><img src="public/contributors/mradityasonicse.png" width="64" height="64" alt="Aditya Soni" /></a>

- [Abhi Jain (@positiveabhii)](https://github.com/positiveabhii), maintainer
- [Steven ML (@zer0sh)](https://github.com/zer0sh)
- [Tariq Mahmood (@TariQMah)](https://github.com/TariQMah)
- [Ammar Elkhateeb (@AmmarBasha2011)](https://github.com/AmmarBasha2011): the unlock-tool message for password-protected PDFs ([#50](https://github.com/positiveabhii/kiss-the-pdf/pull/50)), finding and removing watermarks inside embedded objects ([#77](https://github.com/positiveabhii/kiss-the-pdf/pull/77), [#79](https://github.com/positiveabhii/kiss-the-pdf/pull/79))
- [@Valexander7](https://github.com/Valexander7): non-Latin text in PDF form defaults and options ([#63](https://github.com/positiveabhii/kiss-the-pdf/pull/63)), readable résumé section headings in extracted PDF text ([#61](https://github.com/positiveabhii/kiss-the-pdf/pull/61)), keyboard access for document previews and tool controls ([#65](https://github.com/positiveabhii/kiss-the-pdf/pull/65)), repeated and extra columns kept when converting JSON arrays to CSV ([#78](https://github.com/positiveabhii/kiss-the-pdf/pull/78)), JPEG transparency kept when extracting images ([#80](https://github.com/positiveabhii/kiss-the-pdf/pull/80)), wrapped links kept whole in extracted PDF links ([#81](https://github.com/positiveabhii/kiss-the-pdf/pull/81)), underlined selection in option toggles ([#82](https://github.com/positiveabhii/kiss-the-pdf/pull/82)), CMYK JPEG colours kept when extracting images ([#83](https://github.com/positiveabhii/kiss-the-pdf/pull/83)), inline images extracted from pages and forms ([#84](https://github.com/positiveabhii/kiss-the-pdf/pull/84))
- [Ravikant Bedi (@RavikantBedi)](https://github.com/RavikantBedi): precise CSV correlations for large, closely spaced values ([#64](https://github.com/positiveabhii/kiss-the-pdf/pull/64))
- [Anshika gupta (@AnshikaGupta1602)](https://github.com/AnshikaGupta1602): file types with parameters like `; charset=utf-8` accepted by upload filters ([#85](https://github.com/positiveabhii/kiss-the-pdf/pull/85))
- [Aditya Soni (@mradityasonicse)](https://github.com/mradityasonicse): non-colour selected cues and `aria-pressed` on option pickers ([#86](https://github.com/positiveabhii/kiss-the-pdf/pull/86))

Want to see your face here? Read [CONTRIBUTING.md](CONTRIBUTING.md) and pick up an issue. Every merged pull request counts, from a typo fix to a whole new tool.

## Security

Please report vulnerabilities privately to **abhijain3002@gmail.com** rather than in a public issue. See [SECURITY.md](SECURITY.md).

## Maintainer

Built and maintained by **Abhi Jain**.

- Email: [abhijain3002@gmail.com](mailto:abhijain3002@gmail.com)
- LinkedIn: [in/abhijain03](https://www.linkedin.com/in/abhijain03/)
- Instagram: [@abhii__jainn](https://www.instagram.com/abhii__jainn/)
- Support the project: [Buy me a coffee](https://buymeacoffee.com/abhijain30g)

## License

[MIT](LICENSE) © 2024–2026 Abhi Jain. You're free to use, change and share the code, as long as you keep the copyright notice. Bundled third-party files keep their own licences: each font in `public/fonts/` comes with its licence file (mostly the SIL Open Font License). The KissThePDF name and logo identify this project; please don't use them for a fork in a way that suggests it is the official app.
