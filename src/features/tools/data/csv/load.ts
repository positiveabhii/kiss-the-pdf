import { decodeBytes, parseCsv, type ParsedCsv } from "./csv-core";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const EN: Translate = makeTranslate(undefined);

/** A CSV loaded into memory, with where it came from. */
export type LoadedCsv = ParsedCsv & { encoding: string; fileName: string; size: number };

export type LoadOptions = {
  /** "" = detect. */
  delimiter?: string;
  header?: boolean;
  /** "auto" or a TextDecoder label (utf-8, windows-1252, utf-16le, iso-8859-1…). */
  encoding?: string;
};

export type LoadRequest = {
  id: number;
  bytes?: ArrayBuffer;
  text?: string;
  delimiter?: string;
  header: boolean;
  encoding?: string;
};

export type LoadResponse =
  | { id: number; type: "progress"; progress: number }
  | { id: number; type: "done"; result: ParsedCsv & { encoding: string } }
  | { id: number; type: "error"; error: string };

/** Files above this size are parsed in a Web Worker. */
const WORKER_THRESHOLD = 1_500_000;

/** Hard cap: beyond this, the browser tab is likely to run out of memory. */
export const MAX_BYTES = 300 * 1024 * 1024;

let worker: Worker | null = null;
let nextId = 1;

function getWorker(): Worker {
  if (!worker) worker = new Worker(new URL("./csv.worker.ts", import.meta.url), { type: "module" });
  return worker;
}

function viaWorker(req: Omit<LoadRequest, "id">, onProgress?: (p: number) => void): Promise<ParsedCsv & { encoding: string }> {
  const w = getWorker();
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const onMessage = (e: MessageEvent<LoadResponse>) => {
      if (e.data.id !== id) return;
      if (e.data.type === "progress") onProgress?.(e.data.progress);
      else {
        w.removeEventListener("message", onMessage);
        w.removeEventListener("error", onError);
        if (e.data.type === "done") resolve(e.data.result);
        else reject(new Error(e.data.error));
      }
    };
    const onError = (e: ErrorEvent) => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      worker?.terminate();
      worker = null;
      reject(new Error(e.message || msg("The CSV parser stopped unexpectedly.")));
    };
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    const transfer = req.bytes ? [req.bytes] : [];
    w.postMessage({ ...req, id }, transfer);
  });
}

/** Reads and parses a CSV/TSV file (big files in a worker). */
export async function loadCsvFile(file: File, opts: LoadOptions = {}, onProgress?: (p: number) => void, t: Translate = EN): Promise<LoadedCsv> {
  if (file.size > MAX_BYTES) {
    throw new Error(t("This file is {size} MB. Browsers can hold about {max} MB of CSV in a tab; split it first, or open it in a desktop tool.", { size: Math.round(file.size / 1048576), max: MAX_BYTES / 1048576 }));
  }
  const bytes = await file.arrayBuffer();
  const header = opts.header !== false;
  if (file.size < WORKER_THRESHOLD || typeof Worker === "undefined") {
    const decoded = decodeBytes(new Uint8Array(bytes), opts.encoding);
    const parsed = parseCsv(decoded.text, { delimiter: opts.delimiter, header });
    return { ...parsed, hadBom: decoded.hadBom, encoding: decoded.encoding, fileName: file.name, size: file.size };
  }
  const res = await viaWorker({ bytes, delimiter: opts.delimiter, header, encoding: opts.encoding }, onProgress);
  return { ...res, fileName: file.name, size: file.size };
}

/** Parses pasted text (big pastes in a worker). */
export async function loadCsvText(text: string, opts: LoadOptions = {}, fileName = "pasted.csv"): Promise<LoadedCsv> {
  const header = opts.header !== false;
  const size = text.length;
  if (size < WORKER_THRESHOLD || typeof Worker === "undefined") {
    return { ...parseCsv(text, { delimiter: opts.delimiter, header }), encoding: "utf-8", fileName, size };
  }
  const res = await viaWorker({ text, delimiter: opts.delimiter, header });
  return { ...res, fileName, size };
}
