import { makeTranslate, type Translate } from "@/i18n/format";
import { UserFacingError } from "../../core/pdf-io";
import { openPdfJs, releaseCanvas, renderPageToCanvas } from "../../core/pdfjs";
import { ocrRenderScale, type OcrPageGeometry } from "./ocr-geometry";
import { addTextLayers, type OcrLayer } from "./ocr-layer";
import { pageText } from "./pdf-text";
import { msg } from "@/i18n/msg";

/**
 * OCR for scanned PDFs, in the browser.
 *
 * Each page without a text layer is rendered with pdf.js and read by
 * Tesseract (tesseract.js, WebAssembly, in its own Web Worker). The engine
 * returns the plain text and a text-only PDF layer for the page, which
 * `addTextLayers` lays over the untouched original page.
 *
 * Network use, the one exception to "tools make no network calls": the engine
 * script and WebAssembly core are served from our own origin
 * (/vendor/tesseract, copied by scripts/copy-vendor.mjs), and the language
 * data is downloaded from the jsDelivr CDN the first time a language is used.
 * tesseract.js then keeps it in the browser's IndexedDB, so later runs need
 * no download. The PDF, its page images and the recognised text never leave
 * the worker.
 */

export interface OcrLanguage {
  /** Tesseract language code. */
  code: string;
  label: string;
}

export const OCR_LANGUAGES: OcrLanguage[] = [
  { code: "eng", label: msg("English") },
  { code: "hin", label: msg("Hindi") },
  { code: "spa", label: msg("Spanish") },
  { code: "fra", label: msg("French") },
  { code: "deu", label: msg("German") },
  { code: "por", label: msg("Portuguese") },
  { code: "ind", label: msg("Indonesian") },
  { code: "ita", label: msg("Italian") },
];

/** Where copy-vendor.mjs puts worker.min.js and the tesseract-core-*.wasm.js builds. */
const ENGINE_PATH = "/vendor/tesseract";

export interface OcrPage {
  /** 1-based page number. */
  page: number;
  /**
   * recognized: OCR found text and a layer was added.
   * blank: OCR ran and found nothing.
   * kept: the page already had text, so it was left alone.
   */
  status: "recognized" | "blank" | "kept";
  text: string;
  /** Tesseract's mean confidence (0–100) for recognised pages. */
  confidence?: number;
}

export interface OcrResult {
  /** The original PDF plus text layers; null when OCR found no text at all. */
  pdf: Uint8Array | null;
  /** Text of every page, each under a "----- Page n -----" line. */
  text: string;
  pages: OcrPage[];
}

export interface OcrOptions {
  /** Tesseract language codes, most likely language first. */
  languages: string[];
  /** Run OCR on pages that already have a text layer too. */
  force: boolean;
  /** What is happening right now, for the progress screen. */
  onStatus: (message: string) => void;
  /** The page's translator for status lines; English by default. */
  t?: Translate;
  /** `current` is the page being read, counted among the pages that need OCR. */
  onProgress: (current: number, total: number) => void;
  signal: AbortSignal;
}

const abortError = () => new DOMException("Aborted", "AbortError");

interface Engine {
  recognize(
    canvas: HTMLCanvasElement,
    dpi: number,
    onPercent: (percent: number) => void
  ): Promise<{ text: string; layerPdf: Uint8Array | null; confidence: number }>;
  terminate(): void;
}

function engineError(err: unknown): Error {
  const detail = err instanceof Error ? err.message : String(err);
  if (/importScripts|worker\.min|tesseract-core/i.test(detail)) {
    return new UserFacingError(
      msg("The OCR engine files couldn't be loaded. Check your internet connection, reload the page and try again.")
    );
  }
  if (/fetch|network|traineddata|load failed/i.test(detail)) {
    return new UserFacingError(
      msg("The OCR language data couldn't be downloaded. Check your internet connection and try again. Your PDF was not sent anywhere.")
    );
  }
  return new UserFacingError(`The OCR engine couldn't start in this browser (${detail}).`);
}

async function startEngine(
  languages: string[],
  onStatus: (message: string) => void,
  t: Translate,
  signal: AbortSignal
): Promise<Engine> {
  const { default: Tesseract } = await import("tesseract.js");
  if (signal.aborted) throw abortError();

  // tesseract.js reports a failed job through `errorHandler` and, for some
  // failures (a language file that can't be fetched), never settles the
  // promise it handed out. Every wait therefore also races these two.
  let fail: (err: Error) => void = () => {};
  const failed = new Promise<never>((_, reject) => {
    fail = reject;
  });
  failed.catch(() => {});
  const stopped = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(abortError()), { once: true });
  });
  stopped.catch(() => {});
  const guard = <T,>(work: Promise<T>): Promise<T> => Promise.race([work, failed, stopped]);

  let onPercent: ((percent: number) => void) | null = null;
  const creating = Tesseract.createWorker(languages, Tesseract.OEM.LSTM_ONLY, {
    workerPath: `${ENGINE_PATH}/worker.min.js`,
    corePath: ENGINE_PATH,
    logger: (m) => {
      if (m.status === "recognizing text") onPercent?.(Math.round(m.progress * 100));
      else if (m.status === "loading language traineddata") {
        onStatus(t("Loading language data… {percent}%", { percent: Math.round(m.progress * 100) }));
      } else onStatus(t("Loading the OCR engine…"));
    },
    errorHandler: (err: unknown) => fail(new Error(String(err))),
  });
  // Cancel means stop now: kill the worker thread, even one still starting up.
  const kill = () => void creating.then((w) => w.terminate()).catch(() => {});
  signal.addEventListener("abort", kill, { once: true });

  try {
    onStatus(t("Loading the OCR engine…"));
    const worker = await guard(creating);
    // Full pages: let Tesseract find columns and blocks itself.
    await guard(worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.AUTO }));

    return {
      async recognize(canvas, dpi, report) {
        onPercent = report;
        try {
          await guard(worker.setParameters({ user_defined_dpi: String(dpi) }));
          const { data } = await guard(
            worker.recognize(canvas, { pdfTextOnly: true }, { text: true, pdf: true })
          );
          return {
            text: data.text ?? "",
            layerPdf: data.pdf ? new Uint8Array(data.pdf) : null,
            confidence: data.confidence,
          };
        } finally {
          onPercent = null;
        }
      },
      terminate: kill,
    };
  } catch (err) {
    kill();
    if (signal.aborted) throw abortError();
    throw err instanceof UserFacingError ? err : engineError(err);
  }
}

export async function ocrPdf(bytes: Uint8Array, opts: OcrOptions): Promise<OcrResult> {
  const { signal } = opts;
  const doc = await openPdfJs(bytes);
  let engine: Engine | null = null;
  try {
    // Pass 1: which pages already carry text? Those are left alone.
    const t = opts.t ?? makeTranslate(undefined);
    opts.onStatus(t("Checking pages for existing text…"));
    const existing: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      if (signal.aborted) throw abortError();
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      existing.push(pageText(content.items, { keepLayout: false }).trim());
      page.cleanup();
    }
    const targets: number[] = [];
    existing.forEach((text, i) => {
      if (opts.force || !text) targets.push(i + 1);
    });
    if (!targets.length) {
      throw new UserFacingError(
        doc.numPages === 1
          ? msg("This page already has selectable text, so there is nothing to recognise. Tick “Force OCR on all pages” to run OCR anyway.")
          : `All ${doc.numPages} pages already have selectable text, so there is nothing to recognise. Tick “Force OCR on all pages” to run OCR anyway.`
      );
    }

    engine = await startEngine(opts.languages, opts.onStatus, t, signal);

    // Pass 2: render and read each remaining page.
    const read = new Map<number, OcrPage>();
    const layers: OcrLayer[] = [];
    for (let i = 0; i < targets.length; i++) {
      if (signal.aborted) throw abortError();
      const n = targets[i];
      const label = t("Reading page {n} of {total}…", { n, total: doc.numPages });
      opts.onProgress(i + 1, targets.length);
      opts.onStatus(label);

      const page = await doc.getPage(n);
      const size = page.getViewport({ scale: 1 });
      const scale = ocrRenderScale({ width: size.width, height: size.height });
      const viewport = page.getViewport({ scale });
      const geometry: OcrPageGeometry = {
        view: [page.view[0], page.view[1], page.view[2], page.view[3]],
        rotation: viewport.rotation,
        scale: viewport.scale,
      };
      const canvas = await renderPageToCanvas(page, scale);
      const image = { width: canvas.width, height: canvas.height };
      let result: Awaited<ReturnType<Engine["recognize"]>>;
      try {
        result = await engine.recognize(canvas, Math.max(70, Math.round(scale * 72)), (percent) =>
          opts.onStatus(`${label} ${percent}%`)
        );
      } finally {
        releaseCanvas(canvas);
        page.cleanup();
      }

      const text = result.text.replace(/\s+$/, "");
      if (text && result.layerPdf) {
        layers.push({ pageIndex: n - 1, layerPdf: result.layerPdf, geometry, image });
        read.set(n, { page: n, status: "recognized", text, confidence: result.confidence });
      } else {
        read.set(n, { page: n, status: "blank", text: "" });
      }
    }
    engine.terminate();
    engine = null;

    const pages: OcrPage[] = existing.map(
      (text, i) => read.get(i + 1) ?? { page: i + 1, status: "kept", text }
    );
    let pdf: Uint8Array | null = null;
    if (layers.length) {
      opts.onStatus(t("Adding the text layer to the PDF…"));
      pdf = await addTextLayers(bytes, layers, signal);
    }
    const text = pages.map((p) => `----- Page ${p.page} -----\n${p.text}`).join("\n\n") + "\n";
    return { pdf, text, pages };
  } finally {
    engine?.terminate();
    void doc.loadingTask.destroy();
  }
}
