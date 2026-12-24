"use client";

import { useMemo, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { KeyValueRows, newRow } from "./KeyValueRows";
import type { Row } from "./request-form";
import { appendQuery } from "./request-model";
import { buildQuery, extractQuery, parseQuery, type QsOptions } from "./url-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE_ROWS = (): Row[] => [newRow("q", "red running shoes"), newRow("size", "9"), newRow("size", "10"), newRow("sort", "price_asc"), newRow("page", "2")];
const SAMPLE_TEXT = "https://shop.example.com/search?q=red+running+shoes&size%5B%5D=9&size%5B%5D=10&brand=caf%C3%A9&page=2#results";

function rowsFromText(text: string): Row[] {
  return parseQuery(extractQuery(text)).map((p) => newRow(p.key.replace(/\[\]$/, ""), p.value));
}

/** Key/value rows ⇄ encoded query string, live in both directions. */
export default function QueryStringBuilder({ mode = "build" }: { mode?: string }) {
  const t = useT();
  const parseFirst = mode === "parse";
  const [rows, setRows] = useState<Row[]>(() => (parseFirst ? rowsFromText(SAMPLE_TEXT) : SAMPLE_ROWS()));
  const [text, setText] = useState(parseFirst ? SAMPLE_TEXT : "");
  const [source, setSource] = useState<"rows" | "text">(parseFirst ? "text" : "rows");
  const [base, setBase] = useState("");
  const [o, setO] = useState<QsOptions>({ space: "percent", arrays: "repeat", sort: false, skipEmpty: false, leadingQuestion: true });
  const setOpt = <K extends keyof QsOptions>(k: K, v: QsOptions[K]) => {
    setO((s) => ({ ...s, [k]: v }));
    setSource("rows");
  };

  const active = useMemo(() => rows.filter((r) => r.enabled !== false), [rows]);
  const built = useMemo(() => buildQuery(active, o), [active, o]);
  const shown = source === "text" ? text : built;
  const fullUrl = base.trim() ? appendQuery(base.trim(), built.replace(/^\?/, "")) : "";

  const rowsPanel = (
    <Panel
      title={t("Parameters ({count})", { count: active.length })}
      actions={
        <>
          <button type="button" onClick={() => { setRows(SAMPLE_ROWS()); setSource("rows"); }} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
            <Sparkles size={13} /> {t("Sample")}
          </button>
          <button type="button" onClick={() => { setRows([]); setSource("rows"); }} disabled={!rows.length} aria-label={t("Clear parameters")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
            <Eraser size={14} />
          </button>
        </>
      }
      className="h-[clamp(240px,calc(100dvh-400px),560px)]"
      bodyClassName="kp-scroll overflow-auto"
    >
      <p className="mb-2 text-[11px] text-ink-muted">{t("Type values as plain text; they are encoded for you. Repeat a key to send a list.")}</p>
      <KeyValueRows
        idPrefix="qs"
        rows={rows}
        onChange={(r) => {
          setRows(r);
          setSource("rows");
        }}
        addLabel={msg("Add parameter")}
      />
    </Panel>
  );

  const textPanel = (
    <Panel
      title={msg("Query string")}
      bodyClassName="p-0"
      className="h-[clamp(240px,calc(100dvh-400px),560px)]"
      actions={
        <>
          {parseFirst && (
            <button type="button" onClick={() => { setText(SAMPLE_TEXT); setRows(rowsFromText(SAMPLE_TEXT)); setSource("text"); }} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> {t("Sample")}
            </button>
          )}
          <CopyButton text={shown} />
        </>
      }
    >
      <textarea
        value={shown}
        onChange={(e) => {
          setText(e.target.value);
          setRows(rowsFromText(e.target.value));
          setSource("text");
        }}
        spellCheck={false}
        aria-label={t("Encoded query string")}
        placeholder={t("Paste a query string (a=1&b=2) or a full URL to split it into rows")}
        className="kp-scroll h-full w-full resize-none break-all bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
      />
    </Panel>
  );

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl<QsOptions["space"]>
          label={msg("Spaces as")}
          size="sm"
          value={o.space}
          onChange={(v) => setOpt("space", v)}
          options={[
            { value: "percent", label: "%20" },
            { value: "plus", label: "+" },
          ]}
        />
        <SegmentedControl<QsOptions["arrays"]>
          label={msg("Repeated keys")}
          size="sm"
          value={o.arrays}
          onChange={(v) => setOpt("arrays", v)}
          options={[
            { value: "repeat", label: "a=1&a=2" },
            { value: "brackets", label: "a[]=1&a[]=2" },
            { value: "comma", label: "a=1,2" },
          ]}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-1">
          <Checkbox id="qs-sort" label={msg("Sort keys")} checked={o.sort} onChange={(v) => setOpt("sort", v)} />
          <Checkbox id="qs-empty" label={msg("Skip empty values")} checked={o.skipEmpty} onChange={(v) => setOpt("skipEmpty", v)} />
          <Checkbox id="qs-q" label={msg("Leading ?")} checked={o.leadingQuestion} onChange={(v) => setOpt("leadingQuestion", v)} />
        </div>
      </div>

      <div className={cn("grid gap-3 lg:grid-cols-2")}>
        {parseFirst ? (
          <>
            {textPanel}
            {rowsPanel}
          </>
        ) : (
          <>
            {rowsPanel}
            {textPanel}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <Field label={msg("Base URL (optional)")} htmlFor="qs-base">
            <TextInput id="qs-base" value={base} onChange={(e) => setBase(e.target.value)} placeholder="https://example.com/search" spellCheck={false} className="font-mono" />
          </Field>
        </div>
        {fullUrl && <CopyButton text={fullUrl} label={msg("Copy full URL")} className="mb-1.5" />}
      </div>
      {fullUrl && <p className="break-all font-mono text-[12.5px] text-ink">{fullUrl}</p>}
      {source === "text" && text && built !== text.trim() && (
        <p className="text-[11px] text-ink-muted">
          {t("Re-encoded with the options above:")} <span className="break-all font-mono text-ink">{built || t("(empty)")}</span>
        </p>
      )}
    </div>
  );
}
