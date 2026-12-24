"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ColumnType, Table } from "./csv-core";
import type { SortKey } from "./view";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * Virtualised spreadsheet grid. Only the rows and columns in the viewport are
 * in the DOM, so 100k+ rows scroll as smoothly as 100.
 *
 * Keyboard: arrows / Tab move, Enter or F2 edits, typing starts editing,
 * Escape cancels, Delete clears, Ctrl/Cmd+C copies the cell, Ctrl/Cmd+V pastes
 * a block copied from a spreadsheet.
 */

const ROW_H = 30;
const HEAD_H = 40;
const OVERSCAN_ROWS = 8;

export type CellEdit = { row: number; col: number; value: string };

export const TYPE_BADGE: Record<ColumnType, { label: string; tone: string }> = {
  integer: { label: "123", tone: "bg-sky-soft" },
  number: { label: "1.5", tone: "bg-sky-soft" },
  boolean: { label: "T/F", tone: "bg-mint-soft" },
  date: { label: msg("date"), tone: "bg-butter-soft" },
  string: { label: "abc", tone: "bg-lilac-soft" },
  empty: { label: "—", tone: "bg-stone-soft" },
};

type Props = {
  table: Table;
  /** Table row indices in display order. */
  order: number[];
  /** Table column indices to show, in order. */
  cols: number[];
  types?: ColumnType[];
  sort?: SortKey[];
  onSort?: (col: number, additive: boolean) => void;
  /** Enables editing. Rows/cols are table indices. */
  onEdit?: (edits: CellEdit[]) => void;
  /** Text to highlight in cells (search). */
  highlight?: string;
  /** Extra classes for a cell (e.g. missing values). */
  cellTone?: (row: number, col: number, value: string) => string | undefined;
  /** Extra classes for a whole row (e.g. duplicates). */
  rowTone?: (row: number) => string | undefined;
  onActiveChange?: (cell: { row: number; col: number } | null) => void;
  className?: string;
  style?: React.CSSProperties;
  emptyMessage?: string;
  label?: string;
};

function measure(table: Table, cols: number[], order: number[], types?: ColumnType[]): number[] {
  const sample = order.slice(0, 300);
  return cols.map((c) => {
    let len = table.headers[c].length * 1.05 + (types ? 6 : 2);
    for (const i of sample) {
      const v = table.rows[i][c] ?? "";
      if (v.length > len) len = v.length;
      if (len > 48) break;
    }
    return Math.round(Math.min(340, Math.max(72, len * 7.3 + 24)));
  });
}

function Highlighted({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const parts: React.ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (true) {
    const j = lower.indexOf(q, i);
    if (j < 0 || k > 20) break;
    if (j > i) parts.push(text.slice(i, j));
    parts.push(
      <mark key={k++} className="rounded-sm bg-butter px-0 text-ink">
        {text.slice(j, j + q.length)}
      </mark>
    );
    i = j + q.length;
  }
  parts.push(text.slice(i));
  return <>{parts}</>;
}

export const DataGrid = memo(function DataGrid({
  table,
  order,
  cols,
  types,
  sort = [],
  onSort,
  onEdit,
  highlight = "",
  cellTone,
  rowTone,
  onActiveChange,
  className,
  style,
  emptyMessage = msg("No rows match."),
  label = msg("Data table"),
}: Props) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [size, setSize] = useState({ w: 900, h: 480 });
  const [active, setActive] = useState<{ vr: number; vc: number } | null>(null);
  const [editing, setEditing] = useState<{ value: string } | null>(null);
  const editRef = useRef<HTMLInputElement>(null);
  // Guards against a second commit from the blur that follows Enter/Tab.
  const isEditing = useRef(false);
  const startEdit = (value: string) => {
    isEditing.current = true;
    setEditing({ value });
  };

  const widths = useMemo(() => measure(table, cols, order, types), [table, cols, order, types]);
  const numW = Math.max(48, String(order.length).length * 8 + 22);
  const offsets = useMemo(() => {
    const o = [numW];
    for (const w of widths) o.push(o[o.length - 1] + w);
    return o;
  }, [widths, numW]);
  const totalW = offsets[offsets.length - 1];
  const totalH = HEAD_H + order.length * ROW_H;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Keep the active cell inside the data when the view shrinks.
  const safeActive = active && order.length && cols.length ? { vr: Math.min(active.vr, order.length - 1), vc: Math.min(active.vc, cols.length - 1) } : null;

  useEffect(() => {
    onActiveChange?.(safeActive ? { row: order[safeActive.vr], col: cols[safeActive.vc] } : null);
  }, [safeActive?.vr, safeActive?.vc, order, cols, onActiveChange]); // eslint-disable-line react-hooks/exhaustive-deps

  const firstRow = Math.max(0, Math.floor((scroll.top) / ROW_H) - OVERSCAN_ROWS);
  const lastRow = Math.min(order.length, Math.ceil((scroll.top + size.h) / ROW_H) + OVERSCAN_ROWS);
  let firstCol = 0;
  while (firstCol < cols.length - 1 && offsets[firstCol + 1] < scroll.left + numW) firstCol++;
  let lastCol = firstCol;
  while (lastCol < cols.length && offsets[lastCol] < scroll.left + size.w) lastCol++;
  firstCol = Math.max(0, firstCol - 1);
  lastCol = Math.min(cols.length, lastCol + 1);

  const ensureVisible = useCallback(
    (vr: number, vc: number) => {
      const el = box.current;
      if (!el) return;
      const top = vr * ROW_H;
      const bottom = top + ROW_H;
      const viewH = el.clientHeight - HEAD_H;
      if (top < el.scrollTop) el.scrollTop = top;
      else if (bottom > el.scrollTop + viewH) el.scrollTop = bottom - viewH;
      const left = offsets[vc] - numW;
      const right = offsets[vc + 1];
      if (left < el.scrollLeft) el.scrollLeft = left;
      else if (right > el.scrollLeft + el.clientWidth) el.scrollLeft = right - el.clientWidth;
    },
    [offsets, numW]
  );

  const move = (vr: number, vc: number) => {
    const r = Math.max(0, Math.min(order.length - 1, vr));
    const c = Math.max(0, Math.min(cols.length - 1, vc));
    setActive({ vr: r, vc: c });
    ensureVisible(r, c);
  };

  const commit = (value: string, then?: [number, number]) => {
    if (!isEditing.current) return;
    isEditing.current = false;
    if (safeActive && onEdit) {
      const row = order[safeActive.vr];
      const col = cols[safeActive.vc];
      if ((table.rows[row][col] ?? "") !== value) onEdit([{ row, col, value }]);
    }
    setEditing(null);
    if (then) move(then[0], then[1]);
    requestAnimationFrame(() => box.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (editing || !order.length || !cols.length) return;
    const a = safeActive ?? { vr: 0, vc: 0 };
    const page = Math.max(1, Math.floor((size.h - HEAD_H) / ROW_H) - 1);
    const mod = e.metaKey || e.ctrlKey;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        return move(mod ? order.length - 1 : a.vr + 1, a.vc);
      case "ArrowUp":
        e.preventDefault();
        return move(mod ? 0 : a.vr - 1, a.vc);
      case "ArrowRight":
        e.preventDefault();
        return move(a.vr, mod ? cols.length - 1 : a.vc + 1);
      case "ArrowLeft":
        e.preventDefault();
        return move(a.vr, mod ? 0 : a.vc - 1);
      case "Tab":
        if (!safeActive) return;
        e.preventDefault();
        return move(a.vr, a.vc + (e.shiftKey ? -1 : 1));
      case "PageDown":
        e.preventDefault();
        return move(a.vr + page, a.vc);
      case "PageUp":
        e.preventDefault();
        return move(a.vr - page, a.vc);
      case "Home":
        e.preventDefault();
        return move(mod ? 0 : a.vr, 0);
      case "End":
        e.preventDefault();
        return move(mod ? order.length - 1 : a.vr, cols.length - 1);
      case "Enter":
      case "F2":
        if (!safeActive) return move(0, 0);
        if (onEdit) {
          e.preventDefault();
          startEdit(table.rows[order[a.vr]][cols[a.vc]] ?? "");
        }
        return;
      case "Delete":
      case "Backspace":
        if (safeActive && onEdit) {
          e.preventDefault();
          onEdit([{ row: order[a.vr], col: cols[a.vc], value: "" }]);
        }
        return;
      case "Escape":
        return setActive(null);
    }
    if (mod && e.key.toLowerCase() === "c" && safeActive) {
      e.preventDefault();
      void navigator.clipboard?.writeText(table.rows[order[a.vr]][cols[a.vc]] ?? "");
      return;
    }
    if (!mod && !e.altKey && e.key.length === 1 && safeActive && onEdit) {
      e.preventDefault();
      startEdit(e.key);
    }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    if (editing || !safeActive || !onEdit) return;
    const text = e.clipboardData.getData("text/plain");
    if (!text) return;
    e.preventDefault();
    const lines = text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
    const edits: CellEdit[] = [];
    lines.forEach((line, i) => {
      const vr = safeActive.vr + i;
      if (vr >= order.length) return;
      line.split("\t").forEach((v, j) => {
        const vc = safeActive.vc + j;
        if (vc < cols.length) edits.push({ row: order[vr], col: cols[vc], value: v });
      });
    });
    if (edits.length) onEdit(edits);
  };

  const rows: React.ReactNode[] = [];
  for (let vr = firstRow; vr < lastRow; vr++) {
    const ri = order[vr];
    const r = table.rows[ri];
    const cells: React.ReactNode[] = [];
    for (let vc = firstCol; vc < lastCol; vc++) {
      const c = cols[vc];
      const v = r[c] ?? "";
      const isActive = safeActive?.vr === vr && safeActive.vc === vc;
      const numeric = types && (types[c] === "integer" || types[c] === "number");
      cells.push(
        <div
          key={c}
          role="gridcell"
          aria-selected={isActive}
          onMouseDown={() => setActive({ vr, vc })}
          onDoubleClick={() => onEdit && startEdit(v)}
          className={cn(
            "absolute top-0 h-full truncate border-r border-ink/10 px-2 font-mono text-[12.5px] leading-[30px] text-ink",
            numeric && "text-right tabular-nums",
            cellTone?.(ri, c, v),
            isActive && "z-[1] outline outline-2 -outline-offset-2 outline-violet"
          )}
          style={{ left: offsets[vc], width: widths[vc] }}
        >
          {isActive && editing ? null : <Highlighted text={v.replace(/\r?\n/g, " ↵ ")} q={highlight.toLowerCase()} />}
        </div>
      );
    }
    rows.push(
      <div
        key={ri}
        role="row"
        aria-rowindex={vr + 2}
        className={cn("absolute left-0 border-b border-ink/10", vr % 2 ? "bg-cream/50" : "bg-white", rowTone?.(ri))}
        style={{ top: HEAD_H + vr * ROW_H, height: ROW_H, width: totalW }}
      >
        <div
          role="rowheader"
          className="sticky left-0 z-[2] h-full border-r-2 border-ink/20 bg-paper px-2 text-right font-mono text-[11px] leading-[30px] text-ink-muted"
          style={{ width: numW }}
        >
          {ri + 1}
        </div>
        {cells}
      </div>
    );
  }

  const sortOf = (c: number) => sort.findIndex((k) => k.col === c);

  return (
    <div
      ref={box}
      role="grid"
      aria-label={t(label)}
      aria-rowcount={order.length + 1}
      aria-colcount={cols.length}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      onScroll={(e) => setScroll({ top: e.currentTarget.scrollTop, left: e.currentTarget.scrollLeft })}
      className={cn("kp-scroll relative overflow-auto bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet", className)}
      style={style}
    >
      <div className="relative" style={{ height: Math.max(totalH, HEAD_H + ROW_H), width: totalW }}>
        <div role="row" aria-rowindex={1} className="sticky top-0 z-[3] border-b-2 border-ink bg-butter-soft" style={{ height: HEAD_H, width: totalW }}>
          <div className="sticky left-0 z-[4] h-full border-r-2 border-ink/20 bg-butter-soft" style={{ width: numW }} aria-hidden="true" />
          {cols.slice(firstCol, lastCol).map((c, k) => {
            const vc = firstCol + k;
            const si = sortOf(c);
            const dir = si >= 0 ? sort[si].dir : null;
            const type = types?.[c];
            return (
              <div
                key={c}
                role="columnheader"
                aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
                className="absolute top-0 h-full border-r border-ink/15"
                style={{ left: offsets[vc], width: widths[vc] }}
              >
                <button
                  type="button"
                  disabled={!onSort}
                  onClick={(e) => onSort?.(c, e.shiftKey)}
                  title={onSort ? t("{column}: click to sort, Shift-click to add a sort level", { column: table.headers[c] }) : table.headers[c]}
                  className="flex h-full w-full items-center gap-1.5 px-2 text-left hover:bg-butter disabled:cursor-default disabled:hover:bg-transparent"
                >
                  {type && <span className={cn("shrink-0 rounded border border-ink/30 px-1 font-mono text-[9.5px] font-bold text-ink-soft", TYPE_BADGE[type].tone)}>{t(TYPE_BADGE[type].label)}</span>}
                  <span className="min-w-0 flex-1 truncate font-display text-[12px] font-bold text-ink">{table.headers[c]}</span>
                  {dir && (
                    <span className="flex shrink-0 items-center text-violet">
                      {dir === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                      {sort.length > 1 && <span className="font-mono text-[9px] font-bold">{si + 1}</span>}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        {rows}
        {safeActive && editing && (
          <input
            ref={editRef}
            aria-label={t("Edit {column}, row {row}", { column: table.headers[cols[safeActive.vc]], row: order[safeActive.vr] + 1 })}
            value={editing.value}
            onChange={(e) => setEditing({ value: e.target.value })}
            onBlur={() => editing && commit(editing.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") {
                e.preventDefault();
                commit(editing.value, [safeActive.vr + (e.shiftKey ? -1 : 1), safeActive.vc]);
              } else if (e.key === "Tab") {
                e.preventDefault();
                commit(editing.value, [safeActive.vr, safeActive.vc + (e.shiftKey ? -1 : 1)]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                isEditing.current = false;
                setEditing(null);
                box.current?.focus({ preventScroll: true });
              }
            }}
            className="absolute z-[5] border-2 border-violet bg-white px-2 font-mono text-[12.5px] text-ink shadow-chunky-sm focus:outline-none"
            style={{ top: HEAD_H + safeActive.vr * ROW_H, left: offsets[safeActive.vc], width: Math.max(widths[safeActive.vc], 180), height: ROW_H }}
          />
        )}
        {!order.length && (
          <p className="absolute left-0 right-0 px-4 text-center text-sm font-semibold text-ink-muted" style={{ top: HEAD_H + 24, width: Math.min(totalW, size.w) }}>
            {t(emptyMessage)}
          </p>
        )}
      </div>
    </div>
  );
});
