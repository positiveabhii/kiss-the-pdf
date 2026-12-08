# Tools — how a tool is built

Every tool in `src/config/tools.ts` is rendered on its page by
`ToolRenderer` (client-only, lazy). A tool is **one React component, default
export**, registered by id in its category's `registry.ts`:

```ts
// src/features/tools/pages/registry.ts
export const pagesTools: ToolLoaders = {
  "reverse-pages": () => import("./ReversePages"),
};
```

An id with no entry shows the "needs to be developed" panel. Each `import()`
is its own chunk, so a tool's code (and its libraries) only downloads when its
page is opened. Several ids may share one component file by exporting small
wrappers:

```ts
// PageSizeTool.tsx exports PageSizeTool; these files are one-liners:
// A4Pdf.tsx → export default function A4Pdf() { return <PageSizeTool preset="A4" />; }
```

## Hard rules

1. **Everything runs in the browser.** No network calls, no analytics, no
   cookies, no storage of user files. `fetch` is only for our own static
   assets (e.g. `/vendor/qpdf/*`).
   **One exception:** P2P File Transfer (`secure/P2pFileTransfer.tsx`,
   `secure/p2p/`) exists to send a file to another browser, so it alone may
   use WebRTC, public Nostr signaling relays (via `trystero`, over `wss:`) and
   public STUN. File data is always end-to-end encrypted (AES-256-GCM with a
   key that lives only in the URL fragment or the offer code) and goes
   directly between the two browsers; it never passes through any server we
   run, and there is no TURN fallback. No other tool may copy this.
2. **Never lie about a result.** If a tool cannot do something for a given
   file (scanned page, no form fields, no bookmarks, no watermark found), say
   so plainly instead of producing an unchanged file that looks "done".
3. **Errors a person can act on.** Throw `UserFacingError` (core/pdf-io) for
   anything the user can fix; its message is shown verbatim. Password-locked
   input is refused by the shells with a pointer to *Remove PDF Password*.
4. **Don't freeze the tab on big files.** Report progress via
   `onProgress(i, total)`, check `signal.aborted` in loops, release canvases
   (`releaseCanvas`) after rendering.
5. **Visual language:** slate palette, the primitives in `core/ui.tsx`,
   `SegmentedControl` (features/pdf/components/shared) for a choice of a few,
   lucide-react icons only. No new UI or icon libraries.

## Building blocks (`core/`)

| Module | What it gives you |
|---|---|
| `SimplePdfTool` | The whole pick-PDF → options → run → result flow. Use it for any one-PDF-in tool. `preview` opens a pdf.js doc for thumbnails/placement; `acceptEncrypted` for security tools; `batch` for many PDFs with the same settings (see *Batch mode*). |
| `ToolResult` | `ToolOutput` (`file` / `files` / `report`) and `ToolResultView`. Custom tools end here too. |
| `FileDropZone` | Multi-file / any-type picker with accept matching and rejection reporting. `directories` also takes dropped folders. |
| `PageViewer` | Renders a page at container width; overlay children get `PageGeometry` (`toPdf`, `toScreen`, `rectToPdf`) built on pdf.js's viewport transform — use it for anything placed by clicking/dragging on a page. Handles /Rotate correctly. |
| `pdfjs` | `openPdfJs`, `usePdfJsDocument`, `renderPageToCanvas`, `releaseCanvas`. |
| `pdf-io` | `loadPdf` (friendly errors), `savePdf`, `outputName`, `PAGE_SIZES`, `MM_TO_PT`, `hexToRgb01`, `UserFacingError`. |
| `qpdf` | `runQpdf(bytes, ["{in}", …, "{out}"])` — qpdf in WebAssembly, loaded on demand, for encryption/decryption/permissions. |
| `ui` | `OptionsPanel`, `Field`, `TextInput`, `NumberInput`, `Select`, `ColorInput`, `Checkbox`, `RangeInput`, `Notice`, `PrimaryButton`, `SecondaryButton`. |

Older shared pieces still worth using live in `features/pdf`:
`PdfPageGrid` + `usePageSelection` + `PageScopeSelector` (thumbnail grid with
selection/rotation), `parsePageRange`, `pdfRenderService`, `compressPdf`,
`createZipFromFiles`.

## Batch mode (`batch` on `SimplePdfTool`)

`<SimplePdfTool batch />` lets the drop zone take several PDFs (multi-select,
multi-drop, or a dropped folder, searched at any depth). **One file is the
ordinary flow, unchanged.** Two or more switch to `BatchRunner`: the file
list, the options UI once, then `run` once per file, strictly one after the
other, with a status per file (queued / working / done / failed + reason /
cancelled), an overall progress bar, and downloads one by one or as a ZIP.
A failed file never stops the rest; Cancel stops after the current file.

What your callbacks receive in a batch:

- `options(doc)` and `validate(doc)` get a **stand-in**: the first file that
  opens (files tried before it that can't be opened are marked failed).
  `doc.batch` is set, so use it to avoid presenting that one file's page count
  or contents as facts about all of them, and don't block the button on them.
- `run(ctx)` gets each file's **own** context when its turn comes
  (`ctx.batch = { index, total }`), with `ctx.pdfjs` always `null`.
- `batch={{ validateFile }}` is called with each file's own context just
  before `run`; a returned reason fails that file only. `zipName` names the
  archive.

A tool may opt in only if all of these hold:

1. **One PDF in, one file out.** `run` returns `kind: "file"`, or a `report`
   with a `download` (the download is taken; the report body is *not* shown,
   so nothing the person must read may live only there — e.g. a generated
   password). `files`, and a `report` without a download, fail the file.
2. **The settings mean the same for any document.** Anything inherently
   per-document (a page range, "skip first N") must be checked in
   `validateFile` so a file it doesn't fit fails with the reason — never
   silently processed with different settings. Tools whose options *are* the
   document (pick pages from thumbnails, place something by clicking) must
   not opt in.
3. **`run` is honest on its own.** In the single flow `validate` may stop a
   pointless run (no form fields, no metadata); in a batch `run` is the only
   check per file, so it must throw a `UserFacingError` rather than return an
   unchanged file.
4. **`run` doesn't need `pdfjs`** or anything gathered by the options UI for
   one specific file (`useInspection` results are per file).

Memory: a file's bytes are read when its turn comes and dropped when it ends;
only each result's bytes are kept (as a `Blob`) until the person leaves. A
batch takes up to `BATCH_MAX_FILES` files, each under the usual size limit.
The queue, progress and ZIP-naming logic is DOM-free in `core/batch.ts`
(tests in `core/batch.test.ts`).

## Where logic goes

Keep the PDF work in plain functions (`bytes in → bytes out`) separate from
the component, in the category's `ops/` folder, importing with relative paths.
They can then be exercised from Node without a browser. Write the check as an
`.mts` file (the package is CommonJS, so top-level `await` needs `.mts`) and
run it from the repo root; `@/` imports resolve through the tsconfig:

```bash
npx -y tsx --tsconfig ./tsconfig.json /path/to/check-reverse.mts
```

## Coordinates

PDF space is points (1/72 in), origin **bottom-left**, y up. Screen space is
top-left, y down. Convert with `PageGeometry` from `PageViewer`, never by hand.
When drawing onto a page with pdf-lib, remember pages can have a non-zero
`/Rotate` and a MediaBox that doesn't start at 0,0 (`page.getMediaBox()`).
