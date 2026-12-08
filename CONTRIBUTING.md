# Contributing to KissThePDF

Thanks for wanting to help! KissThePDF is an open-source (MIT) collection of 400 free tools that run entirely in the browser, used by students, freelancers, small businesses and developers who don't want to upload their files anywhere. Every fix and every new tool reaches real people.

You don't need to be an expert. Good first contributions include fixing a wrong result, improving an error message, adding a test, or polishing a page on mobile.

## Ways to help

- **Report a bug.** Something gives a wrong result, crashes on a particular file, or looks broken on your device? [Open a bug report](https://github.com/positiveabhii/kiss-the-pdf/issues/new/choose) with the steps and, if you can share it, a sample file.
- **Suggest a tool.** Use the *New tool* issue template. Describe the job people need done and who needs it.
- **Fix an issue.** Pick an open issue, especially one labelled `good first issue` or `help wanted`. Comment on it first so two people don't build the same thing.
- **Build a new tool.** See [Adding a tool](#adding-a-tool). Please open an issue before starting a large one, so we can agree on the scope.
- **Add a Claude prompt.** The prompt library lives in one data file; see [Adding a prompt](#adding-a-prompt).
- **Improve speed, accessibility or copy.** Large PDFs, keyboard and screen-reader use, and clear wording all matter.

## The rules every change must keep

These are what make KissThePDF different, so pull requests that break them can't be merged:

1. **Files never leave the browser.** No uploads, no server-side processing, no analytics on what people type or open. `fetch` is only for the site's own static assets. The only exception is the optional AI feature, which runs when the user clicks it and goes from the browser straight to the provider they chose, through `kissthepdf-web/src/features/tools/ai-kit/`.
2. **No accounts, no paywalls, no watermarks.**
3. **Never fake a result.** If a tool can't do something for a given file (for example a scanned page has no text), say so clearly rather than returning an unchanged file that looks done.
4. **No new UI or icon libraries.** Use the shared components in `kissthepdf-web/src/features/tools/core/` and `kissthepdf-web/src/features/tools/kit/`, Tailwind and `lucide-react`.
5. **Never invent official requirements.** Government exam and ID pages must quote a verified official source (see [Exam and ID pages](#exam-and-id-pages)).

## Getting set up

You need Node.js 22 (what CI uses; 20.9 or newer works) and npm.

```bash
git clone https://github.com/positiveabhii/kiss-the-pdf.git
cd kiss-the-pdf/kissthepdf-web
npm install
npm run dev        # http://localhost:3000
```

There are no environment variables or services to configure: no database, no API keys. To try the AI features, open **AI settings** in the app and add your own key; it stays in your browser.

A map of the code is in the [README](README.md#project-structure), and the architecture is described in [ARCHITECTURE.md](kissthepdf-web/ARCHITECTURE.md).

## Making a change

1. Fork the repo and create a branch from `main`, for example `fix/compress-large-pdf` or `tool/pdf-booklet`.
2. Keep the change focused: one fix or one tool per pull request.
3. Put pure logic in a `.ts` file next to the component and cover it with a Vitest test (`<name>.test.ts`). Tests run in Node, without a browser.
4. Check your change in the browser at desktop (1440×900) and phone (390×844) sizes, in light and dark themes.
5. Run the same checks CI runs:

   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   npm run build     # also validates the SEO of every built page
   ```

6. Open a pull request and fill in the template. Add screenshots for anything visual, and link the issue it closes.

The maintainer reviews pull requests as time allows. Small, well-described pull requests get merged fastest.

## Adding a tool

A tool has three parts:

1. **Component:** `kissthepdf-web/src/features/tools/<area>/<Name>.tsx`, a client component with a default export.
2. **Registry entry:** `"tool-id": () => import("./Name")` in that folder's `registry.ts`. Each tool loads as its own chunk.
3. **Definition:** a `ToolDefinition` in `kissthepdf-web/src/config/toolsets/<area>.ts` with the page copy: name, description, title, meta description, intro, steps and FAQs.

Then add the tool to the two coverage lists the tests check: AI (`kissthepdf-web/src/features/tools/ai-kit/coverage.ts`, either the AI actions it offers or one line on why it has none) and templates (`kissthepdf-web/src/features/tools/kit/templates/coverage/`). The tests tell you if anything is missing.

The full guides, with the copy rules and quality bar:

- PDF tools: [kissthepdf-web/src/features/tools/README.md](kissthepdf-web/src/features/tools/README.md)
- Everything else: [kissthepdf-web/src/features/tools/kit/README.md](kissthepdf-web/src/features/tools/kit/README.md)

## Adding a prompt

Prompts live in [`kissthepdf-web/src/features/tools/prompts/prompt-library-data.ts`](kissthepdf-web/src/features/tools/prompts/prompt-library-data.ts). A good prompt:

- gives Claude a role and the context it needs;
- marks the parts the user fills in as `[UPPER CASE BLANKS]` (blanks starting with `PASTE` get a large text box), with pasted material wrapped in tags like `<notes>…</notes>`;
- says exactly what to return (format, length, structure);
- tells Claude not to invent facts the user didn't give.

Run `npx vitest run src/features/tools/prompts` to check it.

## Exam and ID pages

The pages under the [government exam hub](https://www.kissthepdf.space/government-exam-pdf-tools) are generated from [`kissthepdf-web/src/content/use-cases/use-cases.json`](kissthepdf-web/src/content/use-cases/use-cases.json). Each record must quote its requirement word for word from an official source (`source_url`, on an official domain) with the date you checked it (`last_verified`). Never add a record whose rule you haven't read on the official portal or notice. `npm run check:use-cases` validates the records.

## Mobile app

The phone app is in `kissthepdf-mobile/` (Expo, React Native).

- **Setup.** Run `npm install` there, then `npm run ios` or `npm run android`. The app needs a development build, because Expo Go lacks its native PDF renderer and scanner.
- **Rules.** The same rules apply as on the website: files stay on the device, no accounts, no tracking, and never a faked result.
- **Changing logic copied from the website.** Edit the website file and run `npm run sync-web`. Don't edit the copies in `kissthepdf-mobile/src/web/`.
- **Before you open a pull request.** Run `npm run check` (types, lint and tests).

See [kissthepdf-mobile/README.md](kissthepdf-mobile/README.md) for the full guide.

## Reporting security issues

Please don't open public issues for vulnerabilities. Report them privately through [GitHub security advisories](https://github.com/positiveabhii/kiss-the-pdf/security/advisories/new) or by email to abhijain3002@gmail.com. See [SECURITY.md](SECURITY.md).

## Be kind

Be respectful and patient in issues and reviews. Assume good intent, critique code rather than people, and help newcomers find their feet. Harassment or abuse of any kind isn't tolerated, and the maintainer may remove comments or block accounts that cross that line.

## Licence

KissThePDF is released under the [MIT licence](LICENSE). By submitting a contribution you agree that it is licensed under the same terms. Third-party files bundled in the repo, such as the fonts in `kissthepdf-web/public/fonts/` (each with its own licence file), and the npm dependencies keep their own licences.
