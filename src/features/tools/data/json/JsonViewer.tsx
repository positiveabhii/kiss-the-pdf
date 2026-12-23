"use client";

import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown, ChevronUp, FileJson, Search, X } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { childPath, isContainer, toPointer } from "./path";
import { searchJson, summary } from "./tree";
import { parseJsonLoc } from "./validate";
import { HeaderButton, JsonInput, PANE_HEIGHT } from "./JsonInput";
import { AiAssist } from "../../ai-kit/AiAssist";
import { explainJsonAction } from "./json-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = JSON.stringify(
  {
    store: "Corner Books",
    open: true,
    rating: 4.7,
    manager: null,
    address: { street: "12 High Street", city: "Leeds", postcode: "LS1 4AB" },
    books: [
      { isbn: "9780141439518", title: "Pride and Prejudice", author: "Jane Austen", price: 7.99, tags: ["classic", "romance"] },
      { isbn: "9780451524935", title: "1984", author: "George Orwell", price: 8.5, tags: ["classic", "dystopia"] },
      { isbn: "9780547928227", title: "The Hobbit", author: "J. R. R. Tolkien", price: 10.99, tags: ["fantasy"] },
    ],
  },
  null,
  2
);

/** Files above this size skip the textarea (editing megabytes in a textarea is slow). */
const BIG = 1_000_000;
const PAGE = 200;

type Sel = { path: string; keys: (string | number)[]; value: unknown };

type Ctx = {
  isOpen: (path: string, depth: number) => boolean;
  toggle: (path: string, depth: number) => void;
  limit: (path: string) => number;
  more: (path: string) => void;
  matchSet: Set<string>;
  current: string | null;
  selected: string | null;
  select: (s: Sel) => void;
  query: string;
};

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-butter px-0.5 text-ink">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

function Scalar({ v, query }: { v: unknown; query: string }) {
  if (v === null) return <span className="text-ink-muted">null</span>;
  if (typeof v === "string") {
    const shown = v.length > 400 ? v.slice(0, 400) + "…" : v;
    return (
      <span className="break-all text-emerald-700">
        &quot;<Highlight text={shown} query={query} />&quot;
      </span>
    );
  }
  if (typeof v === "number") return <span className="text-blue-700"><Highlight text={String(v)} query={query} /></span>;
  return <span className="text-amber-700"><Highlight text={String(v)} query={query} /></span>;
}

const TreeNode = memo(function TreeNode({
  name,
  value,
  path,
  keys,
  depth,
  ctx,
}: {
  name: string | number | null;
  value: unknown;
  path: string;
  keys: (string | number)[];
  depth: number;
  ctx: Ctx;
}) {
  const t = useT();
  const container = isContainer(value);
  const open = container && ctx.isOpen(path, depth);
  const isArr = Array.isArray(value);
  const entries: [string | number, unknown][] = open ? (isArr ? (value as unknown[]).map((v, i) => [i, v]) : Object.entries(value as Record<string, unknown>)) : [];
  const limit = open ? ctx.limit(path) : 0;
  const hit = ctx.matchSet.has(path);
  return (
    <div role="treeitem" aria-expanded={container ? open : undefined} aria-selected={ctx.selected === path}>
      <div
        data-path={path}
        onClick={() => ctx.select({ path, keys, value })}
        className={cn(
          "flex cursor-pointer items-start gap-1 rounded px-1 py-[1px] hover:bg-butter-soft",
          ctx.selected === path && "bg-violet-soft",
          ctx.current === path && "ring-2 ring-violet"
        )}
        style={{ paddingLeft: depth * 14 + 4 }}
      >
        {container ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              ctx.toggle(path, depth);
            }}
            aria-label={open ? t("Collapse {path}", { path }) : t("Expand {path}", { path })}
            className="mt-[1px] shrink-0 rounded text-ink-soft hover:bg-butter"
          >
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="w-[14px] shrink-0" />
        )}
        <span className="min-w-0">
          {name !== null && (
            <>
              <span className={typeof name === "number" ? "text-ink-muted" : "font-semibold text-violet-deep"}>
                {typeof name === "number" ? name : <Highlight text={name} query={ctx.query} />}
              </span>
              <span className="text-ink-muted">: </span>
            </>
          )}
          {container ? (
            <span className="text-ink-muted">
              {isArr ? "[" : "{"}
              {!open && (
                <>
                  <span className="px-1 text-[11px] italic">{summary(value, t)}</span>
                  {isArr ? "]" : "}"}
                </>
              )}
            </span>
          ) : (
            <Scalar v={value} query={hit ? ctx.query : ""} />
          )}
        </span>
      </div>
      {open && (
        <div role="group">
          {entries.slice(0, limit).map(([k, v]) => (
            <TreeNode key={k} name={k} value={v} path={childPath(path, k)} keys={[...keys, k]} depth={depth + 1} ctx={ctx} />
          ))}
          {entries.length > limit && (
            <button
              type="button"
              onClick={() => ctx.more(path)}
              className="my-0.5 rounded-md border-2 border-dashed border-ink/40 px-2 py-0.5 text-xs font-bold text-ink-soft hover:border-ink hover:text-ink"
              style={{ marginLeft: (depth + 1) * 14 + 22 }}
            >
              {t("Show {count} more of {total}", { count: num(Math.min(PAGE * 5, entries.length - limit), 0), total: num(entries.length - limit, 0) })}
            </button>
          )}
          <div className="text-ink-muted" style={{ paddingLeft: depth * 14 + 22 }}>
            {isArr ? "]" : "}"}
          </div>
        </div>
      )}
    </div>
  );
});

export default function JsonViewer() {
  const t = useT();
  const [text, setText] = useState("");
  const [big, setBig] = useState<{ name: string; size: number; text: string } | null>(null);
  const source = big ? big.text : text;
  const deferred = useDeferredValue(source);

  const parsed = useMemo(() => {
    if (!deferred.trim()) return null;
    try {
      return { value: parseJsonLoc(deferred, t) as unknown };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [deferred, t]);

  const [depthOpen, setDepthOpen] = useState(2);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [limits, setLimits] = useState<Map<string, number>>(() => new Map());
  const [selected, setSelected] = useState<Sel | null>(null);
  const [query, setQuery] = useState("");
  const dq = useDeferredValue(query);
  const [cursor, setCursor] = useState(0);
  const treeRef = useRef<HTMLDivElement>(null);

  const value = parsed && "value" in parsed ? parsed.value : undefined;
  const search = useMemo(() => (value !== undefined && dq.trim() ? searchJson(value, dq) : null), [value, dq]);
  const matchSet = useMemo(() => new Set(search?.matches ?? []), [search]);
  const current = search && search.matches.length ? search.matches[Math.min(cursor, search.matches.length - 1)] : null;

  const resetView = useCallback((depth: number) => {
    setDepthOpen(depth);
    setExpanded(new Set());
    setCollapsed(new Set());
  }, []);

  const ctx: Ctx = useMemo(
    () => ({
      isOpen: (path, depth) => {
        if (collapsed.has(path)) return false;
        if (expanded.has(path) || search?.ancestors.has(path)) return true;
        return depth < depthOpen;
      },
      toggle: (path, depth) => {
        const openNow = !collapsed.has(path) && (expanded.has(path) || !!search?.ancestors.has(path) || depth < depthOpen);
        if (openNow) {
          setCollapsed((s) => new Set(s).add(path));
          setExpanded((s) => {
            const n = new Set(s);
            n.delete(path);
            return n;
          });
        } else {
          setExpanded((s) => new Set(s).add(path));
          setCollapsed((s) => {
            const n = new Set(s);
            n.delete(path);
            return n;
          });
        }
      },
      // Containers on the way to search matches show every child so matches are reachable.
      limit: (path) => (search?.ancestors.has(path) ? Math.max(limits.get(path) ?? PAGE, 5000) : (limits.get(path) ?? PAGE)),
      more: (path) => setLimits((m) => new Map(m).set(path, (m.get(path) ?? PAGE) + PAGE * 5)),
      matchSet,
      current,
      selected: selected?.path ?? null,
      select: setSelected,
      query: dq.trim(),
    }),
    [collapsed, expanded, depthOpen, search, limits, matchSet, current, selected, dq]
  );

  // Bring the current search match into view.
  useEffect(() => {
    if (!current || !treeRef.current) return;
    const el = treeRef.current.querySelector(`[data-path="${CSS.escape(current)}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const step = (d: number) => {
    const n = search?.matches.length ?? 0;
    if (n) setCursor((c) => (Math.min(c, n - 1) + d + n) % n);
  };

  const selValue = selected ? (isContainer(selected.value) ? JSON.stringify(selected.value, null, 2) : JSON.stringify(selected.value)) : "";

  return (
    <div className="grid w-full gap-3 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      {big ? (
        <Panel
          title={msg("JSON file")}
          className={PANE_HEIGHT}
          actions={
            <HeaderButton onClick={() => setBig(null)} label={t("Close file")}>
              <X size={13} /> {t("Close")}
            </HeaderButton>
          }
        >
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <FileJson size={32} className="text-violet" aria-hidden="true" />
            <p className="break-all font-display text-sm font-bold text-ink">{big.name}</p>
            <p className="text-xs text-ink-muted">{t("{size} · kept out of the text box so the viewer stays fast.", { size: bytes(big.size) })}</p>
          </div>
        </Panel>
      ) : (
        <JsonInput
          id="jview-input"
          value={text}
          onChange={(v) => {
            setText(v);
            setCursor(0);
          }}
          sample={SAMPLE}
          placeholder={msg("Paste JSON or drop a .json file (large files welcome).")}
          invalid={!!parsed && "error" in parsed}
          onFile={async (f) => {
            if (f.size <= BIG) return false;
            setBig({ name: f.name, size: f.size, text: await f.text() });
            resetView(1);
            return true;
          }}
        />
      )}

      <Panel
        title={msg("Tree")}
        className={PANE_HEIGHT}
        bodyClassName="flex min-h-0 flex-col p-0"
        actions={
          <>
            <AiAssist className="px-2.5 py-1 text-xs shadow-none" title={msg("AI: explain this JSON")} actions={[explainJsonAction(deferred)]} />
            <HeaderButton onClick={() => resetView(deferred.length > 2_000_000 ? 4 : Infinity)} disabled={value === undefined} label={t("Expand all")}>
              <ChevronsUpDown size={13} /> <span className="hidden sm:inline">{t("Expand all")}</span>
            </HeaderButton>
            <HeaderButton onClick={() => resetView(1)} disabled={value === undefined} label={t("Collapse all")}>
              <ChevronsDownUp size={13} /> <span className="hidden sm:inline">{t("Collapse")}</span>
            </HeaderButton>
          </>
        }
      >
        <div className="flex items-center gap-1.5 border-b-2 border-ink bg-white px-2 py-1.5">
          <Search size={14} className="shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                step(e.shiftKey ? -1 : 1);
              }
            }}
            placeholder={t("Search keys and values")}
            aria-label={t("Search keys and values")}
            className="min-w-0 flex-1 bg-transparent py-1 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {search && (
            <span className="shrink-0 font-mono text-[11px] font-bold text-ink-soft" aria-live="polite">
              {search.matches.length ? `${Math.min(cursor, search.matches.length - 1) + 1} / ${num(search.matches.length, 0)}${search.truncated ? "+" : ""}` : t("No matches")}
            </span>
          )}
          <button type="button" onClick={() => step(-1)} disabled={!search?.matches.length} aria-label={t("Previous match")} className="rounded p-1 text-ink hover:bg-butter-soft disabled:opacity-30">
            <ChevronUp size={14} />
          </button>
          <button type="button" onClick={() => step(1)} disabled={!search?.matches.length} aria-label={t("Next match")} className="rounded p-1 text-ink hover:bg-butter-soft disabled:opacity-30">
            <ChevronDown size={14} />
          </button>
        </div>

        <div ref={treeRef} role="tree" aria-label={t("JSON tree")} className="kp-scroll min-h-0 flex-1 overflow-auto p-2 font-mono text-[12.5px] leading-relaxed text-ink">
          {!parsed && <p className="p-2 font-sans text-sm text-ink-muted">{t("Paste JSON or open a file to explore it as a tree. Click any line to get its path.")}</p>}
          {parsed && "error" in parsed && (
            <div className="p-1 font-sans">
              <Notice tone="error">{parsed.error}</Notice>
            </div>
          )}
          {value !== undefined && <TreeNode name={null} value={value} path="$" keys={[]} depth={0} ctx={ctx} />}
        </div>

        {selected && (
          <div className="space-y-1 border-t-2 border-ink bg-cream px-2 py-1.5">
            <div className="flex min-w-0 items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[12px] font-bold text-ink" title={selected.path}>
                {selected.path}
              </code>
              <CopyButton text={selected.path} label={msg("Path")} />
              <CopyButton text={toPointer(selected.keys) || "/"} label={msg("Pointer")} />
              <CopyButton text={selValue} label={msg("Value")} />
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
