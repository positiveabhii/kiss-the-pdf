/// <reference lib="webworker" />
import Papa from "papaparse";
import { decodeBytes, detectDelimiter, detectNewline, quoteMessage, tableFromRows, type CsvIssue } from "./csv-core";
import type { LoadRequest, LoadResponse } from "./load";

/**
 * Parses big CSV files off the main thread so the page stays responsive.
 * Streams the text through papaparse in 2 MB chunks and reports progress.
 */
const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (e: MessageEvent<LoadRequest>) => {
  const { id, bytes, text: givenText, delimiter: forced, header, encoding } = e.data;
  try {
    const decoded = givenText !== undefined ? { text: givenText, encoding: "utf-8", hadBom: false } : decodeBytes(new Uint8Array(bytes!), encoding);
    const text = decoded.text.charCodeAt(0) === 0xfeff ? decoded.text.slice(1) : decoded.text;
    const delimiter = forced || detectDelimiter(text);
    const newline = detectNewline(text);
    const data: string[][] = [];
    const issues: CsvIssue[] = [];
    let lastReport = 0;
    // String input streams fine in papaparse; its typings only allow `chunk` for files.
    const config = {
      delimiter,
      skipEmptyLines: true,
      chunkSize: 2 * 1024 * 1024,
      chunk: (res: Papa.ParseResult<string[]>) => {
        for (const r of res.data) data.push(r);
        for (const er of res.errors) {
          if (er.type === "Quotes" && issues.length < 200) issues.push({ row: data.length - res.data.length + (er.row ?? 0) + 1, code: er.code, message: quoteMessage(er.code) });
        }
        const cursor = res.meta.cursor ?? 0;
        if (cursor - lastReport > 1_000_000) {
          lastReport = cursor;
          ctx.postMessage({ id, type: "progress", progress: Math.min(0.99, cursor / text.length) } satisfies LoadResponse);
        }
      },
    };
    Papa.parse<string[]>(text, config as unknown as Papa.ParseConfig<string[]>);
    const table = tableFromRows(data, header);
    ctx.postMessage({
      id,
      type: "done",
      result: { ...table, delimiter, newline, hadBom: decoded.hadBom, issues, encoding: decoded.encoding },
    } satisfies LoadResponse);
  } catch (err) {
    ctx.postMessage({ id, type: "error", error: err instanceof Error ? err.message : String(err) } satisfies LoadResponse);
  }
};
