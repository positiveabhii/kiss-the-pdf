"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, FileUp, Search } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { bytes as fmtBytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { errorText } from "../ui-error";
import { asciiChar, BYTES_PER_ROW, detectType, findAll, formatOffset, hexByte, hexDump, parseHexPattern, parseOffset, readNumbers, textPattern } from "./hex-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const ROW_H = 22;
/** Browsers cap element heights around 16–33 million px; beyond this the scrollbar is scaled. */
const MAX_SCROLL_H = 8_000_000;
const WARN_SIZE = 512 * 1024 * 1024;
const MAX_SIZE = 2 * 1024 * 1024 * 1024 - 1;
const COPY_LIMIT = 1024 * 1024;

type Loaded = { name: string; size: number; data: Uint8Array };
type Sel = { anchor: number; focus: number };

/** First index in sorted `arr` that is >= x. */
function lowerBound(arr: number[], x: number): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Hex viewer for any local file: virtualised rows, jump, search, byte inspector. */
export default function HexViewer() {
  const t = useT();
  const [file, setFile] = useState<Loaded | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewH, setViewH] = useState(400);
  const [sel, setSel] = useState<Sel | null>(null);
  const [jump, setJump] = useState("");
  const [jumpError, setJumpError] = useState<string | null>(null);
  const [mode, setMode] = useState<"text" | "hex">("text");
  const [query, setQuery] = useState("");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [hits, setHits] = useState<number[]>([]);
  const [hitLen, setHitLen] = useState(0);
  const [hitIndex, setHitIndex] = useState(-1);
  const [searchMsg, setSearchMsg] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const open = useCallback(async (f: File) => {
    setError(null);
    if (f.size > MAX_SIZE) {
      setError(t("{name} is {size}. A browser tab can hold at most about 2 GB in memory, so open a smaller file or a slice of it.", { name: f.name, size: fmtBytes(f.size) }));
      return;
    }
    setLoading(true);
    try {
      const data = new Uint8Array(await f.arrayBuffer());
      setFile({ name: f.name, size: f.size, data });
      setSel(data.length ? { anchor: 0, focus: 0 } : null);
      setHits([]);
      setHitIndex(-1);
      setSearchMsg(null);
      setScrollTop(0);
      if (scroller.current) scroller.current.scrollTop = 0;
    } catch {
      setError(t("The file could not be read. It may be too large for this device's memory."));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Measure the viewport of the virtual list.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [file]);

  const data = file?.data;
  const rows = data ? Math.ceil(data.length / BYTES_PER_ROW) : 0;
  const visibleRows = Math.max(1, Math.ceil(viewH / ROW_H));
  const realH = rows * ROW_H;
  const virtH = Math.min(realH, MAX_SCROLL_H);
  const maxScroll = Math.max(0, virtH - viewH);
  const scaled = realH > MAX_SCROLL_H;
  const fullRows = Math.max(1, Math.floor(viewH / ROW_H));
  const maxFirst = Math.max(0, rows - fullRows);
  const firstRow = !scaled ? Math.floor(scrollTop / ROW_H) : Math.round((maxScroll ? scrollTop / maxScroll : 0) * maxFirst);

  const scrollToOffset = useCallback(
    (offset: number) => {
      const el = scroller.current;
      if (!el || !rows) return;
      const row = Math.floor(offset / BYTES_PER_ROW);
      if (row >= firstRow && row < firstRow + visibleRows - 1) return;
      const targetRow = Math.max(0, row - Math.floor(visibleRows / 3));
      const top = !scaled ? targetRow * ROW_H : (Math.min(targetRow, maxFirst) / (maxFirst || 1)) * maxScroll;
      el.scrollTop = top;
      setScrollTop(top);
    },
    [rows, firstRow, visibleRows, scaled, maxFirst, maxScroll]
  );

  const selStart = sel ? Math.min(sel.anchor, sel.focus) : -1;
  const selEnd = sel ? Math.max(sel.anchor, sel.focus) : -1;
  const selLen = sel ? selEnd - selStart + 1 : 0;

  const doJump = () => {
    if (!data) return;
    const o = parseOffset(jump);
    if (o === null) {
      setJumpError(t("Type an offset like 0x1F40 or 8000."));
      return;
    }
    if (o >= data.length) {
      setJumpError(t("The file ends at 0x{hex} ({offset}).", { hex: (data.length - 1).toString(16).toUpperCase(), offset: num(data.length - 1, 0) }));
      return;
    }
    setJumpError(null);
    setSel({ anchor: o, focus: o });
    scrollToOffset(o);
  };

  const doSearch = () => {
    if (!data) return;
    setSearchMsg(null);
    let pattern: (number | null)[];
    try {
      if (!query) throw new Error(mode === "hex" ? msg("Type some hex bytes, e.g. 25 50 44 46.") : msg("Type some text to find."));
      pattern = mode === "hex" ? parseHexPattern(query) : textPattern(query, ignoreCase);
    } catch (e) {
      setHits([]);
      setHitIndex(-1);
      setSearchMsg(errorText(t, e));
      return;
    }
    const found = findAll(data, pattern, 10000, mode === "text" && ignoreCase);
    setHits(found);
    setHitLen(pattern.length);
    if (!found.length) {
      setHitIndex(-1);
      setSearchMsg(t("No matches."));
      return;
    }
    // Start at the first match after the cursor.
    const from = selStart >= 0 ? lowerBound(found, selStart + (hits.length ? 1 : 0)) : 0;
    const i = from < found.length ? from : 0;
    goToHit(found, i, pattern.length);
    if (found.length >= 10000) setSearchMsg(t("Showing the first 10,000 matches."));
  };

  const goToHit = (list: number[], i: number, len: number) => {
    setHitIndex(i);
    const o = list[i];
    setSel({ anchor: o, focus: o + len - 1 });
    scrollToOffset(o);
  };

  const step = (dir: 1 | -1) => {
    if (!hits.length) return;
    goToHit(hits, (hitIndex + dir + hits.length) % hits.length, hitLen);
  };

  // Matches that touch the visible rows, for highlighting.
  const visibleHit = useMemo(() => {
    const set = new Set<number>();
    if (!hits.length || !data) return set;
    const startByte = firstRow * BYTES_PER_ROW;
    const endByte = Math.min(data.length, (firstRow + visibleRows + 1) * BYTES_PER_ROW);
    for (let i = lowerBound(hits, startByte - hitLen + 1); i < hits.length && hits[i] < endByte; i++) {
      for (let b = hits[i]; b < hits[i] + hitLen; b++) set.add(b);
    }
    return set;
  }, [hits, hitLen, firstRow, visibleRows, data]);

  const type = useMemo(() => (data ? detectType(data) : null), [data]);
  const numbers = useMemo(() => (data && selStart >= 0 ? readNumbers(data, selStart) : null), [data, selStart]);

  const selection = () => (data && sel ? data.subarray(selStart, Math.min(selEnd + 1, selStart + COPY_LIMIT)) : new Uint8Array(0));
  const selectionHex = () => Array.from(selection(), hexByte).join(" ");
  const selectionText = () => new TextDecoder("utf-8", { fatal: false }).decode(selection());

  const onByte = (offset: number, e: React.MouseEvent) => {
    setSel((s) => (e.shiftKey && s ? { anchor: s.anchor, focus: offset } : { anchor: offset, focus: offset }));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!data || !sel) return;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: BYTES_PER_ROW, ArrowUp: -BYTES_PER_ROW };
    const d = moves[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(data.length - 1, sel.focus + d));
    setSel(e.shiftKey ? { anchor: sel.anchor, focus: next } : { anchor: next, focus: next });
    scrollToOffset(next);
  };

  if (!file) {
    return (
      <div className="w-full space-y-3 text-left">
        <FileDropZone accept="" onFiles={(f) => void open(f[0])} title={loading ? msg("Reading…") : msg("Open any file")} subtitle={msg("Binary, image, PDF, archive, executable: see every byte")} formatsLabel={msg("Any file · Read locally, never uploaded")} disabled={loading} />
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }

  const shown = data ? Array.from({ length: Math.max(0, Math.min(scaled ? fullRows : visibleRows + 1, rows - firstRow)) }, (_, i) => firstRow + i) : [];
  const offsetWidth = formatOffset(0, file.size).length;

  return (
    <div className="grid w-full gap-3 text-left lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <form
            className="flex items-end gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              doJump();
            }}
          >
            <div className="space-y-1.5">
              <label htmlFor="hex-jump" className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                {t("Go to offset")}
              </label>
              <input id="hex-jump" value={jump} onChange={(e) => setJump(e.target.value)} placeholder={t("0x1F40 or 8000")} className="w-36 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" />
            </div>
            <button type="submit" className="rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
              {t("Go")}
            </button>
          </form>
          <form
            className="flex flex-wrap items-end gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              doSearch();
            }}
          >
            <SegmentedControl
              label={msg("Find")}
              size="sm"
              value={mode}
              onChange={(v) => {
                setMode(v);
                setHits([]);
                setHitIndex(-1);
              }}
              options={[
                { value: "text", label: msg("Text") },
                { value: "hex", label: msg("Hex bytes") },
              ]}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={mode === "hex" ? t("Hex bytes to find") : t("Text to find")}
              placeholder={mode === "hex" ? t("25 50 44 46 (?? = any)") : t("Text (UTF-8)")}
              className="w-44 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
            <button type="submit" aria-label={t("Find")} className="rounded-lg border-2 border-ink bg-violet p-2 text-white shadow-chunky-sm">
              <Search size={14} />
            </button>
            <button type="button" onClick={() => step(-1)} disabled={!hits.length} aria-label={t("Previous match")} className="rounded-lg border-2 border-ink bg-white p-2 text-ink disabled:opacity-30">
              <ChevronUp size={14} />
            </button>
            <button type="button" onClick={() => step(1)} disabled={!hits.length} aria-label={t("Next match")} className="rounded-lg border-2 border-ink bg-white p-2 text-ink disabled:opacity-30">
              <ChevronDown size={14} />
            </button>
            {mode === "text" && (
              <div className="pb-1.5">
                <Checkbox id="hex-case" label={msg("Ignore case")} checked={ignoreCase} onChange={setIgnoreCase} />
              </div>
            )}
          </form>
          <p className="pb-1.5 font-mono text-[11px] font-bold text-ink-muted" aria-live="polite">
            {hits.length ? t("{current} of {total}", { current: num(hitIndex + 1, 0), total: num(hits.length, 0) }) : ""}
          </p>
        </div>
        {(jumpError || searchMsg) && <Notice tone={jumpError ? "error" : "info"}>{jumpError ?? searchMsg}</Notice>}

        <Panel
          title={<span className="normal-case tracking-normal">{file.name}</span>}
          bodyClassName="p-0"
          actions={
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <FileUp size={13} /> {t("Open another")}
            </button>
          }
        >
          {file.size === 0 ? (
            <p className="p-4 text-sm text-ink-muted">{t("This file is empty (0 bytes).")}</p>
          ) : (
            <div className="kp-scroll overflow-x-auto">
              <div className="min-w-[640px] font-mono text-[12.5px]">
                <div className="flex border-b-2 border-ink bg-butter-soft px-3 py-1 text-[11px] font-bold text-ink-soft" aria-hidden="true">
                  <span style={{ width: `${offsetWidth + 2}ch` }}>{t("Offset")}</span>
                  <span className="flex">
                    {Array.from({ length: BYTES_PER_ROW }, (_, i) => (
                      <span key={i} className={cn("w-[3ch] text-center", i === 8 && "ml-[1ch]")}>
                        {hexByte(i)}
                      </span>
                    ))}
                  </span>
                  <span className="ml-[2ch]">ASCII</span>
                </div>
                <div
                  ref={scroller}
                  tabIndex={0}
                  onKeyDown={onKey}
                  onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
                  role="grid"
                  aria-label={t("File bytes. Use arrow keys to move the selection, Shift to extend it.")}
                  className="kp-scroll relative h-[clamp(240px,calc(100dvh-440px),640px)] overflow-y-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet"
                >
                  <div className="relative" style={{ height: virtH }}>
                    <div className={scaled ? "sticky top-0" : "absolute inset-x-0"} style={scaled ? undefined : { top: firstRow * ROW_H }}>
                      {shown.map((r) => {
                        const start = r * BYTES_PER_ROW;
                        const cells = [];
                        const chars = [];
                        for (let i = 0; i < BYTES_PER_ROW; i++) {
                          const o = start + i;
                          const inFile = o < data!.length;
                          const b = inFile ? data![o] : 0;
                          const selected = inFile && o >= selStart && o <= selEnd;
                          const hit = visibleHit.has(o);
                          const cls = cn(selected ? "bg-violet text-white" : hit ? "bg-butter" : b === 0 ? "text-ink-muted" : "text-ink", inFile && "cursor-pointer hover:outline hover:outline-1 hover:outline-ink");
                          cells.push(
                            <span key={i} onMouseDown={inFile ? (e) => onByte(o, e) : undefined} className={cn("w-[3ch] text-center", i === 8 && "ml-[1ch]", cls)}>
                              {inFile ? hexByte(b) : ""}
                            </span>
                          );
                          chars.push(
                            <span key={i} onMouseDown={inFile ? (e) => onByte(o, e) : undefined} className={cn("w-[1ch]", cls)}>
                              {inFile ? asciiChar(b) : ""}
                            </span>
                          );
                        }
                        return (
                          <div key={r} role="row" className="flex items-center whitespace-pre px-3 odd:bg-white even:bg-cream/50" style={{ height: ROW_H }}>
                            <span className="font-bold text-ink-soft" style={{ width: `${offsetWidth + 2}ch` }}>
                              {formatOffset(start, file.size)}
                            </span>
                            <span className="flex">{cells}</span>
                            <span className="ml-[2ch] flex border-l border-ink/20 pl-[1ch]">{chars}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <aside className="kp-scroll space-y-3 lg:max-h-[calc(100dvh-200px)] lg:overflow-y-auto">
        <Panel title={msg("File")}>
          <dl className="space-y-1 text-[12.5px]">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">{t("Size")}</dt>
              <dd className="font-mono font-bold text-ink">{fmtBytes(file.size)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">{t("Bytes")}</dt>
              <dd className="font-mono font-bold text-ink">{num(file.size, 0)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-ink-muted">{t("Detected")}</dt>
              <dd className="text-right font-bold text-ink">{type ? t(type.name) : t("Unknown binary")}</dd>
            </div>
          </dl>
          {file.size > WARN_SIZE && <p className="mt-2 text-[11px] text-ink-muted">{t("Large file: searching may take a few seconds.")}</p>}
        </Panel>

        <Panel title={msg("Selection")}>
          {sel && numbers ? (
            <div className="space-y-2 text-[12px]">
              <p className="font-mono text-ink">
                0x{selStart.toString(16).toUpperCase()} ({num(selStart, 0)})
                {selLen > 1 && <span className="text-ink-muted"> · {t("{count} bytes", { count: num(selLen, 0) })}</span>}
              </p>
              <table className="w-full font-mono text-[11.5px]">
                <tbody>
                  {(
                    [
                      ["uint8", numbers.uint8],
                      ["int8", numbers.int8],
                      ["uint16 LE", numbers.uint16le],
                      ["uint16 BE", numbers.uint16be],
                      ["int16 LE", numbers.int16le],
                      ["uint32 LE", numbers.uint32le],
                      ["uint32 BE", numbers.uint32be],
                      ["int32 LE", numbers.int32le],
                      ["float32 LE", numbers.float32le],
                      ["float64 LE", numbers.float64le],
                    ] as [string, number | null][]
                  ).map(([k, v]) => (
                    <tr key={k} className="border-b border-ink/10">
                      <th scope="row" className="py-0.5 pr-2 text-left font-normal text-ink-muted">
                        {k}
                      </th>
                      <td className="break-all py-0.5 text-right text-ink">{v === null ? "—" : Number.isInteger(v) ? String(v) : v.toPrecision(7)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap gap-1.5">
                <CopyButton text={selectionHex} label={msg("Copy hex")} />
                <CopyButton text={selectionText} label={msg("Copy text")} />
                <DownloadButton data={() => hexDump(data!, selStart, Math.min(selEnd + 1, selStart + COPY_LIMIT))} fileName={`${file.name}.hexdump.txt`} label={msg("Dump")} />
              </div>
              <p className="text-[11px] text-ink-muted">{t("Click a byte to select it, Shift-click or Shift + arrows to select a range.")}</p>
            </div>
          ) : (
            <p className="text-[12px] text-ink-muted">{t("Click a byte to inspect it.")}</p>
          )}
        </Panel>
      </aside>

      <input
        ref={fileRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void open(f);
          e.target.value = "";
        }}
      />
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
