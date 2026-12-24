/**
 * Tesseract (tesseract.js, WebAssembly in a Web Worker) for Image to Text.
 *
 * Loads exactly as OCR PDF does (src/features/tools/convert/ops/ocr.ts): the
 * worker script and WebAssembly core come from our own origin
 * (/vendor/tesseract, copied by scripts/copy-vendor.mjs). Language data is
 * fetched by tesseract.js from its default location the first time a
 * language is used and then kept in the browser's IndexedDB. Images and
 * recognised text never leave the worker.
 */

import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

const ENGINE_PATH = "/vendor/tesseract";

export type PageMode = "auto" | "block" | "line";

export type OcrRun = { text: string; confidence: number };

export interface ImageOcrEngine {
  recognize(canvas: HTMLCanvasElement, mode: PageMode, onPercent: (p: number) => void): Promise<OcrRun>;
  terminate(): void;
}

export class OcrEngineError extends UserError {}

function explain(err: unknown): OcrEngineError {
  const detail = err instanceof Error ? err.message : String(err);
  if (/importScripts|worker\.min|tesseract-core/i.test(detail)) {
    return new OcrEngineError(msg("The OCR engine files couldn't be loaded. Check your internet connection, reload the page and try again."));
  }
  if (/fetch|network|traineddata|load failed/i.test(detail)) {
    return new OcrEngineError(msg("The language data couldn't be downloaded. Check your internet connection and try again. Your images were not sent anywhere."));
  }
  return new OcrEngineError(msg("The OCR engine couldn't start in this browser ({detail})."), { detail });
}

/** `onStatus` gets the English text and its values, for the caller to translate. */
export async function startImageOcr(languages: string[], onStatus: (source: string, vars?: Record<string, number>) => void): Promise<ImageOcrEngine> {
  const { default: Tesseract } = await import("tesseract.js");

  // A job that fails (for example a language file that can't be fetched) is
  // reported through errorHandler and may never settle, so every wait races it.
  let fail: (e: Error) => void = () => {};
  const failed = new Promise<never>((_, reject) => {
    fail = reject;
  });
  failed.catch(() => {});
  const guard = <T,>(p: Promise<T>) => Promise.race([p, failed]);

  let onPercent: ((p: number) => void) | null = null;
  const creating = Tesseract.createWorker(languages, Tesseract.OEM.LSTM_ONLY, {
    workerPath: `${ENGINE_PATH}/worker.min.js`,
    corePath: ENGINE_PATH,
    logger: (m) => {
      if (m.status === "recognizing text") onPercent?.(Math.round(m.progress * 100));
      else if (m.status === "loading language traineddata") onStatus(msg("Loading language data… {percent}%"), { percent: Math.round(m.progress * 100) });
      else onStatus(msg("Loading the OCR engine…"));
    },
    errorHandler: (e: unknown) => fail(new Error(String(e))),
  });
  // Stopping settles any job in progress (as a rejection) and kills the worker thread.
  const kill = () => {
    fail(new OcrEngineError(msg("Stopped.")));
    void creating.then((w) => w.terminate()).catch(() => {});
  };

  try {
    onStatus(msg("Loading the OCR engine…"));
    const worker = await guard(creating);
    const psm = { auto: Tesseract.PSM.AUTO, block: Tesseract.PSM.SINGLE_BLOCK, line: Tesseract.PSM.SINGLE_LINE };
    return {
      async recognize(canvas, mode, report) {
        onPercent = report;
        try {
          await guard(worker.setParameters({ tessedit_pageseg_mode: psm[mode], preserve_interword_spaces: "1" }));
          const { data } = await guard(worker.recognize(canvas));
          return { text: data.text ?? "", confidence: data.confidence ?? 0 };
        } finally {
          onPercent = null;
        }
      },
      terminate: kill,
    };
  } catch (err) {
    kill();
    throw err instanceof OcrEngineError ? err : explain(err);
  }
}

export { explain as explainOcrError };
