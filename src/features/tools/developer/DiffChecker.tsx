"use client";

import { Fragment, useDeferredValue, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Eraser, FileUp, Sparkles } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { num, pct } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { collapseRows, inlineDiff, lineDiff, unifiedLines, unifiedPatch, type Gap, type Part, type Row } from "./diff-core";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { summarizeDiffAction } from "./diff-ai";

const SAMPLE_A = `# Release checklist
1. Run the unit tests
2. Update the changelog
3. Bump the version to 2.3.0
4. Tag the release
5. Deploy to staging

Contact: ops@example.com`;

const SAMPLE_B = `# Release checklist
1. Run the unit and end-to-end tests
2. Update the changelog
3. Bump the version to 2.4.0
4. Tag the release
5. Deploy to staging
6. Smoke-test production

Contact: release@example.com`;

const MAX_ROWS = 4000;
const BIG = 1_000_000;

type Granularity = "line" | "word" | "char";

function Parts({ parts, side }: { parts: Part[]; side: "left" | "right" }) {
  return (
    <>
      {parts.map((p, i) =>
        p.type === "same" ? (
          <span key={i}>{p.text}</span>
        ) : (
          <span key={i} className={cn("rounded-[2px]", side === "left" ? "bg-coral/45" : "bg-mint")}>
            {p.text}
          </span>
        )
      )}
    </>
  );
}

const lineText = "min-w-0 whitespace-pre-wrap break-all px-2 py-0.5";
const lineNo = "select-none px-1.5 py-0.5 text-right text-ink-muted";

/** Compare two texts by line, word or character, side by side or unified, with a downloadable patch. */
export default function DiffChecker({ granularity: initialGranularity = "line" }: { granularity?: string }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [granularity, setGranularity] = useState<Granularity>((["line", "word", "char"].includes(initialGranularity) ? initialGranularity : "line") as Granularity);
  const [view, setView] = useState<"split" | "unified">("split");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreBlankLines, setIgnoreBlankLines] = useState(false);
  const [collapse, setCollapse] = useState(true);
  const [opened, setOpened] = useState<Set<Gap>>(new Set());
  const [names, setNames] = useState({ a: "original.txt", b: "changed.txt" });
  const fileA = useRef<HTMLInputElement>(null);
  const fileB = useRef<HTMLInputElement>(null);

  const dA = useDeferredValue(a);
  const dB = useDeferredValue(b);
  const hasInput = dA !== "" || dB !== "";

  const lines = useMemo(
    () => (granularity === "line" && hasInput ? lineDiff(dA, dB, { ignoreWhitespace, ignoreCase, ignoreBlankLines }) : null),
    [granularity, hasInput, dA, dB, ignoreWhitespace, ignoreCase, ignoreBlankLines]
  );
  const inline = useMemo(
    () => (granularity !== "line" && hasInput ? inlineDiff(dA, dB, granularity, { ignoreCase, ignoreWhitespace }) : null),
    [granularity, hasInput, dA, dB, ignoreCase, ignoreWhitespace]
  );
  const items = useMemo(() => (lines ? (collapse ? collapseRows(lines.rows, 3) : lines.rows) : []), [lines, collapse]);
  const unified = useMemo(() => (lines && view === "unified" ? unifiedLines(lines.rows) : []), [lines, view]);

  const timedOut = hasInput && ((granularity === "line" && !lines) || (granularity !== "line" && !inline));
  const identical = lines ? lines.stats.additions === 0 && lines.stats.deletions === 0 : inline ? inline.added === 0 && inline.removed === 0 : false;
  const patch = () => unifiedPatch(a, b, names.a, names.b);

  const load = async (side: "a" | "b", f: File | undefined) => {
    if (!f) return;
    const text = await f.text();
    if (side === "a") setA(text);
    else setB(text);
    setNames((n) => ({ ...n, [side]: f.name }));
  };

  const inputPanel = (side: "a" | "b") => {
    const value = side === "a" ? a : b;
    const set = side === "a" ? setA : setB;
    const label = side === "a" ? "Original text" : "Changed text";
    return (
      <Panel
        title={side === "a" ? "Original" : "Changed"}
        bodyClassName="p-0"
        className="h-[clamp(130px,calc(28dvh-40px),280px)]"
        actions={
          <>
            <button type="button" onClick={() => (side === "a" ? fileA : fileB).current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <FileUp size={13} /> Open
            </button>
            <button type="button" onClick={() => set("")} disabled={!value} aria-label={`Clear ${label.toLowerCase()}`} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          </>
        }
      >
        <textarea
          value={value}
          onChange={(e) => set(e.target.value)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const f = e.dataTransfer.files?.[0];
            if (f) {
              e.preventDefault();
              void load(side, f);
            }
          }}
          spellCheck={false}
          aria-label={label}
          placeholder={side === "a" ? "Paste the original text or drop a file" : "Paste the changed text or drop a file"}
          className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[12.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </Panel>
    );
  };

  const renderSplitRow = (r: Row, key: string) => (
    <div key={key} className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem_minmax(0,1fr)] border-b border-ink/5">
      <span className={cn(lineNo, r.left && r.kind !== "same" && "bg-coral-soft")}>{r.left?.no ?? ""}</span>
      <span className={cn(lineText, r.kind === "same" ? "" : r.left ? "bg-coral-soft" : "bg-cream/70")}>
        {r.left ? r.left.parts ? <Parts parts={r.left.parts} side="left" /> : r.left.text || " " : ""}
      </span>
      <span className={cn(lineNo, "border-l-2 border-ink/10", r.right && r.kind !== "same" && "bg-mint-soft")}>{r.right?.no ?? ""}</span>
      <span className={cn(lineText, r.kind === "same" ? "" : r.right ? "bg-mint-soft" : "bg-cream/70")}>
        {r.right ? r.right.parts ? <Parts parts={r.right.parts} side="right" /> : r.right.text || " " : ""}
      </span>
    </div>
  );

  const renderGap = (g: Gap, key: string) => (
    <button
      key={key}
      type="button"
      onClick={() => setOpened((s) => new Set(s).add(g))}
      className="block w-full border-y border-ink/10 bg-sky-soft/60 px-3 py-1 text-left font-mono text-[11px] font-bold text-ink-soft hover:bg-sky-soft"
    >
      Show {num(g.count)} unchanged line{g.count === 1 ? "" : "s"}
    </button>
  );

  let shown = 0;
  const splitView = () =>
    items.map((it, i) => {
      if (shown > MAX_ROWS) return null;
      if (it.kind === "gap") {
        if (!opened.has(it)) return renderGap(it, `g${i}`);
        shown += it.rows.length;
        return <Fragment key={`g${i}`}>{it.rows.map((r, j) => renderSplitRow(r, `g${i}-${j}`))}</Fragment>;
      }
      shown++;
      return renderSplitRow(it, `r${i}`);
    });

  const unifiedView = () =>
    unified.slice(0, MAX_ROWS).map((l, i) => (
      <div
        key={i}
        className={cn("grid grid-cols-[2.75rem_2.75rem_1.25rem_minmax(0,1fr)] border-b border-ink/5", l.kind === "del" && "bg-coral-soft", l.kind === "add" && "bg-mint-soft")}
      >
        <span className={lineNo}>{l.oldNo ?? ""}</span>
        <span className={lineNo}>{l.newNo ?? ""}</span>
        <span className="select-none py-0.5 text-center font-bold text-ink-soft">{l.kind === "del" ? "−" : l.kind === "add" ? "+" : ""}</span>
        <span className={lineText}>{l.parts ? <Parts parts={l.parts} side={l.kind === "del" ? "left" : "right"} /> : l.text || " "}</span>
      </div>
    ));

  const tooMany = granularity === "line" && (view === "unified" ? unified.length : lines ? (collapse ? items.length : lines.rows.length) : 0) > MAX_ROWS;

  return (
    <Workbench className="space-y-3">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label="Compare by"
          size="sm"
          value={granularity}
          onChange={setGranularity}
          options={[
            { value: "line", label: "Lines" },
            { value: "word", label: "Words" },
            { value: "char", label: "Characters" },
          ]}
        />
        {granularity === "line" && (
          <SegmentedControl
            label="View"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "split", label: "Side by side" },
              { value: "unified", label: "Unified" },
            ]}
          />
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 pb-1.5">
          {granularity !== "char" && <Checkbox id="diff-ws" label="Ignore whitespace" checked={ignoreWhitespace} onChange={setIgnoreWhitespace} />}
          <Checkbox id="diff-case" label="Ignore case" checked={ignoreCase} onChange={setIgnoreCase} />
          {granularity === "line" && <Checkbox id="diff-blank" label="Ignore blank lines" checked={ignoreBlankLines} onChange={setIgnoreBlankLines} />}
          {granularity === "line" && view === "split" && <Checkbox id="diff-collapse" label="Hide unchanged lines" checked={collapse} onChange={setCollapse} />}
        </div>
        <div className="ml-auto flex flex-wrap gap-1.5 pb-0.5">
          <AiAssist className="!py-1 text-xs" title="AI diff summary" actions={[summarizeDiffAction({ a, b, nameA: names.a, nameB: names.b })]} />
          <button
            type="button"
            onClick={() => {
              setA(SAMPLE_A);
              setB(SAMPLE_B);
              setNames({ a: "original.txt", b: "changed.txt" });
            }}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
          >
            <Sparkles size={13} /> Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setA(b);
              setB(a);
              setNames((n) => ({ a: n.b, b: n.a }));
            }}
            disabled={!a && !b}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:opacity-40"
          >
            <ArrowLeftRight size={13} /> Swap
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {inputPanel("a")}
        {inputPanel("b")}
      </div>

      {granularity === "char" && dA.length + dB.length > BIG && <Notice tone="warning">These texts are over 1 MB. Character mode can be slow on text this large; Lines or Words is much faster.</Notice>}
      {timedOut && <Notice tone="error">The texts are too different to compare by {granularity === "line" ? "line" : granularity === "word" ? "word" : "character"} within a few seconds. Try Lines, or compare smaller sections.</Notice>}

      <Panel
        title={
          !hasInput ? (
            "Differences"
          ) : identical ? (
            "No differences"
          ) : lines ? (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 normal-case tracking-normal">
              <span className="text-teal">+{num(lines.stats.additions)}</span>
              <span className="text-coral">−{num(lines.stats.deletions)}</span>
              <span className="hidden font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted sm:inline">
                {num(lines.stats.changed)} changed · {num(lines.stats.unchanged)} same · {pct(lines.stats.similarity, 0)} similar
              </span>
            </span>
          ) : inline ? (
            <span className="flex items-center gap-3 normal-case tracking-normal">
              <span className="text-teal">+{num(inline.added)}</span>
              <span className="text-coral">−{num(inline.removed)}</span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{granularity === "char" ? "characters" : "words and spaces"}</span>
            </span>
          ) : (
            "Differences"
          )
        }
        bodyClassName="p-0"
        className="h-[clamp(220px,calc(72dvh-330px),760px)]"
        actions={
          <>
            <CopyButton text={hasInput ? patch : ""} label="Copy patch" />
            <DownloadButton data={hasInput ? patch : ""} fileName="changes.diff" mime="text/x-diff;charset=utf-8" label=".diff" />
          </>
        }
      >
        <div className="kp-scroll h-full overflow-auto font-mono text-[12.5px] leading-relaxed text-ink">
          {!hasInput ? (
            <p className="p-3 font-sans text-sm text-ink-muted">Paste two versions above. Differences show here as you type; nothing is uploaded.</p>
          ) : identical && (lines || inline) ? (
            <p className="p-3 font-sans text-sm text-ink-soft">
              The texts are identical{ignoreWhitespace || ignoreCase || ignoreBlankLines ? " with the current ignore options" : ""}.
            </p>
          ) : granularity === "line" ? (
            <>
              {view === "split" ? splitView() : unifiedView()}
              {tooMany && <p className="p-3 font-sans text-xs text-ink-muted">Showing the first {num(MAX_ROWS)} rows. Download the .diff for the full comparison.</p>}
            </>
          ) : inline ? (
            <p className="whitespace-pre-wrap break-words p-3">
              {inline.parts.map((p, i) =>
                p.type === "same" ? (
                  <span key={i}>{p.text}</span>
                ) : p.type === "del" ? (
                  <del key={i} className="rounded-[2px] bg-coral-soft text-ink decoration-coral">
                    {p.text}
                  </del>
                ) : (
                  <ins key={i} className="rounded-[2px] bg-mint-soft text-ink no-underline">
                    {p.text}
                  </ins>
                )
              )}
            </p>
          ) : null}
        </div>
      </Panel>
      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">The .diff is a standard unified patch of the exact texts; ignore options only change the view.</p>

      <input ref={fileA} type="file" className="sr-only" tabIndex={-1} accept="text/*,.txt,.md,.json,.csv,.xml,.html,.css,.js,.ts,.tsx,.py,.java,.c,.cpp,.go,.rs,.yml,.yaml,.ini,.log,.sql,.diff" onChange={(e) => { void load("a", e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={fileB} type="file" className="sr-only" tabIndex={-1} accept="text/*,.txt,.md,.json,.csv,.xml,.html,.css,.js,.ts,.tsx,.py,.java,.c,.cpp,.go,.rs,.yml,.yaml,.ini,.log,.sql,.diff" onChange={(e) => { void load("b", e.target.files?.[0]); e.target.value = ""; }} />
    </Workbench>
  );
}
