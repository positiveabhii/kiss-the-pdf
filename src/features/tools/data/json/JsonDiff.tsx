"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight, Sparkles } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { diffJson, diffReport, preview, type DiffKind } from "./diff";
import { AiAssist } from "../../ai-kit/AiAssist";
import { summarizeDiffAction } from "./json-ai";
import { parseJsonLoc } from "./validate";
import { HeaderButton, JsonInput, OptionsBar, PANE_HEIGHT } from "./JsonInput";

const LEFT = `{
  "id": 42,
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "roles": ["admin", "editor"],
  "settings": { "theme": "light", "alerts": true },
  "lastLogin": "2026-11-28"
}`;
const RIGHT = `{
  "name": "Ada King",
  "id": 42,
  "roles": ["admin", "editor", "billing"],
  "settings": { "alerts": true, "theme": "dark" },
  "phone": "+44 20 7946 0000"
}`;

const TONE: Record<DiffKind, string> = { added: "bg-mint", removed: "bg-coral", changed: "bg-butter" };
const SIGN: Record<DiffKind, string> = { added: "+", removed: "−", changed: "~" };

function parse(text: string): { value?: unknown; error?: string } {
  if (!text.trim()) return {};
  try {
    return { value: parseJsonLoc(text) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

/** Compare two JSON documents by meaning, not by text. */
export default function JsonDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [ignoreOrder, setIgnoreOrder] = useState(false);
  const [filter, setFilter] = useState<DiffKind | "all">("all");
  const dl = useDeferredValue(left);
  const dr = useDeferredValue(right);
  const a = useMemo(() => parse(dl), [dl]);
  const b = useMemo(() => parse(dr), [dr]);
  const ready = "value" in a && "value" in b && !a.error && !b.error && dl.trim() && dr.trim();
  const diff = useMemo(() => (ready ? diffJson(a.value, b.value, { ignoreArrayOrder: ignoreOrder }) : null), [ready, a, b, ignoreOrder]);
  const counts = useMemo(() => {
    const c = { added: 0, removed: 0, changed: 0 };
    for (const d of diff ?? []) c[d.kind]++;
    return c;
  }, [diff]);
  const shown = (diff ?? []).filter((d) => filter === "all" || d.kind === filter);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <div className="pb-1">
          <Checkbox id="jd-order" label="Ignore array order" checked={ignoreOrder} onChange={setIgnoreOrder} />
        </div>
        <p className="pb-1 text-xs text-ink-muted">Object key order and whitespace never count as differences.</p>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <AiAssist className="px-2.5 py-1 text-xs shadow-none" title="AI: summarize the changes" actions={[summarizeDiffAction(diff)]} />
          <HeaderButton
            onClick={() => {
              setLeft(LEFT);
              setRight(RIGHT);
            }}
          >
            <Sparkles size={13} /> Sample
          </HeaderButton>
          <HeaderButton
            onClick={() => {
              setLeft(right);
              setRight(left);
            }}
            disabled={!left && !right}
          >
            <ArrowLeftRight size={13} /> Swap
          </HeaderButton>
        </div>
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-3">
        <JsonInput id="jd-left" label="Original" value={left} onChange={setLeft} invalid={!!a.error} placeholder="Paste the original JSON" />
        <JsonInput id="jd-right" label="Changed" value={right} onChange={setRight} invalid={!!b.error} placeholder="Paste the changed JSON" />

        <Panel
          title={diff ? `Differences · ${num(diff.length, 0)}` : "Differences"}
          className={PANE_HEIGHT}
          bodyClassName="kp-scroll overflow-auto space-y-2"
          actions={diff && diff.length ? <CopyButton text={() => diffReport(diff)} label="Copy report" /> : undefined}
        >
          {a.error && <Notice tone="error">Original: {a.error}</Notice>}
          {b.error && <Notice tone="error">Changed: {b.error}</Notice>}
          {!diff && !a.error && !b.error && <p className="text-sm text-ink-muted">Paste two JSON documents. Every added, removed and changed value is listed here with its path.</p>}
          {diff && diff.length === 0 && <ResultHero label="Result" value="No differences" sub="Both documents hold the same data." tone="bg-mint" />}
          {diff && diff.length > 0 && (
            <>
              <div className="flex flex-wrap gap-1.5">
                <Chip active={filter === "all"} onClick={() => setFilter("all")}>
                  All {num(diff.length, 0)}
                </Chip>
                {(["changed", "added", "removed"] as DiffKind[]).map((k) => (
                  <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
                    {k[0].toUpperCase() + k.slice(1)} {num(counts[k], 0)}
                  </Chip>
                ))}
              </div>
              <ul className="space-y-1.5">
                {shown.slice(0, 1000).map((d, i) => (
                  <li key={`${d.path}-${i}`} className="rounded-lg border-2 border-ink bg-white p-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded border-2 border-ink font-mono text-xs font-bold text-ink", TONE[d.kind])} aria-label={d.kind}>
                        {SIGN[d.kind]}
                      </span>
                      <code className="min-w-0 flex-1 break-all font-mono text-[12px] font-bold text-ink">{d.path}</code>
                      <CopyButton text={d.path} size="icon" label={`Copy path ${d.path}`} />
                    </div>
                    <div className="mt-1 break-all pl-7 font-mono text-[11.5px] leading-relaxed">
                      {d.kind !== "added" && <div className="text-red-600">{preview(d.before, 160)}</div>}
                      {d.kind !== "removed" && <div className="text-emerald-700">{preview(d.after, 160)}</div>}
                    </div>
                  </li>
                ))}
              </ul>
              {shown.length > 1000 && <p className="text-xs text-ink-muted">Showing the first 1,000. Copy the report for the full list.</p>}
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
