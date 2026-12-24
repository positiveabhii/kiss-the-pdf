"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Loader2, Sparkles } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { compileRegex, formatValues, normalizeFlags, parseRegexLiteral, RegexSyntaxError, type ExtractOptions, type ExtractResult, type ListFormat, type RegexJob } from "./regex-core";
import { useRegexJob } from "./regex-runner";
import { PatternInput } from "./regex-ui";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { explainRegexAction, writeRegexAction } from "./regex-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const PRESETS: { id: string; label: string; pattern: string; flags: string }[] = [
  { id: "emails", label: msg("Email addresses"), pattern: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}", flags: "g" },
  { id: "urls", label: "URLs", pattern: "https?:\\/\\/[^\\s<>\"')\\]]+", flags: "gi" },
  { id: "numbers", label: msg("Numbers"), pattern: "-?\\d+(?:[.,]\\d+)*", flags: "g" },
  { id: "hashtags", label: msg("Hashtags"), pattern: "(?<![\\p{L}\\p{M}\\p{N}_])#[\\p{L}\\p{M}\\p{N}_]+", flags: "gu" },
  { id: "mentions", label: msg("@mentions"), pattern: "(?<![\\w@.])@[A-Za-z0-9_]{1,30}\\b", flags: "g" },
  { id: "ipv4", label: msg("IPv4 addresses"), pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\b", flags: "g" },
  { id: "phones", label: msg("Phone numbers"), pattern: "\\+?\\d[\\d\\s().-]{7,}\\d", flags: "g" },
  { id: "dates", label: msg("Dates (YYYY-MM-DD)"), pattern: "\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b", flags: "g" },
  { id: "quoted", label: msg("Quoted strings"), pattern: "\"((?:[^\"\\\\]|\\\\.)*)\"", flags: "g" },
  { id: "kv", label: msg("key=value pairs"), pattern: "(?<key>[\\w.-]+)=(?<value>\"[^\"]*\"|\\S+)", flags: "g" },
];

const SAMPLE =
  'From: Priya <priya.sharma@example.in>  Cc: ops@example.com, PRIYA.SHARMA@example.in\nServer 10.0.4.21 failed at 2024-06-11; retry from 192.168.1.7 on 2024-06-12.\nDocs: https://example.com/docs?page=2 and http://status.example.org.\nCall +91 98765 43210 or (415) 555-2671. #outage #followup @devops\nlevel=error service="billing api" retries=3';

const FORMATS: { value: ListFormat; label: string }[] = [
  { value: "lines", label: msg("One per line") },
  { value: "comma", label: msg("Comma separated") },
  { value: "custom", label: msg("Custom separator") },
  { value: "json", label: msg("JSON array") },
  { value: "csv", label: msg("CSV (all groups)") },
];

/** Pull every regex match (or one capture group) out of text as a list, JSON or CSV. */
export default function RegexMatchExtractor({ preset = "emails" }: { preset?: string }) {
  const t = useT();
  const start = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];
  const [presetId, setPresetId] = useState(start.id);
  const [pattern, setPattern] = useState(start.pattern);
  const [flags, setFlags] = useState(start.flags);
  const [text, setText] = useState("");
  const [group, setGroup] = useState("0");
  const [format, setFormat] = useState<ListFormat>("lines");
  const [separator, setSeparator] = useState("; ");
  const [unique, setUnique] = useState(true);
  const [ci, setCi] = useState(false);
  const [sort, setSort] = useState<ExtractOptions["sort"]>("none");
  const [trim, setTrim] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dPattern = useDeferredValue(pattern);
  const dFlags = useDeferredValue(flags);
  const dText = useDeferredValue(text);
  const dGroup = useDeferredValue(group);

  const syntax = useMemo(() => {
    if (!dPattern) return null;
    try {
      compileRegex(dPattern, dFlags);
      return null;
    } catch (e) {
      return e as RegexSyntaxError;
    }
  }, [dPattern, dFlags]);

  const job = useMemo<RegexJob | null>(
    () =>
      dPattern && !syntax && dText
        ? { kind: "extract", source: dPattern, flags: normalizeFlags(`${dFlags}g`), text: dText, options: { group: dGroup.trim() || "0", unique, caseInsensitiveUnique: ci, sort, trim } }
        : null,
    [dPattern, dFlags, dText, dGroup, unique, ci, sort, trim, syntax]
  );
  const run = useRegexJob<ExtractResult>(job);
  const result = job ? run.data : null;
  const output = result ? formatValues(result.values, format, separator, { headers: result.headers, rows: result.rows }) : "";
  const groupOptions = result ? result.headers.slice(1).map((h, i) => (h.startsWith("group ") ? `${i + 1}` : t("{number} or {name}", { number: String(i + 1), name: h }))) : [];

  const ext = format === "json" ? "json" : format === "csv" ? "csv" : "txt";
  const mime = format === "json" ? "application/json" : format === "csv" ? "text/csv;charset=utf-8" : undefined;

  return (
    <Workbench className="space-y-3">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
          <Field label={msg("Pattern (JavaScript regex)")} htmlFor="rxe-pattern">
            <PatternInput
              id="rxe-pattern"
              pattern={pattern}
              flags={flags}
              onPattern={(v) => {
                setPattern(v);
                setPresetId("custom");
              }}
              onFlags={setFlags}
              onLiteral={(v) => {
                const lit = parseRegexLiteral(v);
                if (!lit) return false;
                setPattern(lit.source);
                setFlags(lit.flags);
                setPresetId("custom");
                return true;
              }}
              invalid={!!syntax}
            />
          </Field>
          <Field label={msg("Preset")} htmlFor="rxe-preset">
            <Select
              id="rxe-preset"
              value={presetId}
              onChange={(id) => {
                const p = PRESETS.find((x) => x.id === id);
                setPresetId(id);
                if (p) {
                  setPattern(p.pattern);
                  setFlags(p.flags);
                  setGroup(p.id === "quoted" ? "1" : "0");
                }
              }}
              options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), ...(presetId === "custom" ? [{ value: "custom", label: msg("Custom pattern") }] : [])]}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="w-[170px]">
            <Field label={msg("Group (0 = whole match)")} htmlFor="rxe-group">
              <TextInput id="rxe-group" value={group} onChange={(e) => setGroup(e.target.value)} placeholder={t("0, 1 or a name")} className="font-mono" />
            </Field>
          </div>
          <Field label={msg("Output")} htmlFor="rxe-format">
            <Select id="rxe-format" value={format} onChange={setFormat} options={FORMATS} />
          </Field>
          {format === "custom" && (
            <div className="w-[110px]">
              <Field label={msg("Separator")} htmlFor="rxe-sep" hint={msg("\\n and \\t work")}>
                <TextInput id="rxe-sep" value={separator} onChange={(e) => setSeparator(e.target.value)} className="font-mono" />
              </Field>
            </div>
          )}
          <Field label={msg("Sort")} htmlFor="rxe-sort">
            <Select
              id="rxe-sort"
              value={sort}
              onChange={setSort}
              options={[
                { value: "none", label: msg("Order found") },
                { value: "asc", label: msg("A → Z (natural)") },
                { value: "desc", label: "Z → A" },
                { value: "length", label: msg("Shortest first") },
              ]}
            />
          </Field>
          <div className="flex flex-wrap gap-x-4 gap-y-1 pb-2">
            <Checkbox id="rxe-unique" label={msg("Remove duplicates")} checked={unique} onChange={setUnique} />
            {unique && <Checkbox id="rxe-ci" label={msg("Ignore case for duplicates")} checked={ci} onChange={setCi} />}
            <Checkbox id="rxe-trim" label={msg("Trim spaces")} checked={trim} onChange={setTrim} />
          </div>
          <AiAssist
            className="mb-1 ml-auto"
            title={msg("AI pattern assist")}
            actions={[
              writeRegexAction({
                sampleText: text,
                extract: true,
                apply: (r) => {
                  setPattern(r.pattern);
                  setFlags(r.flags);
                  setPresetId("custom");
                  setGroup("0");
                },
              }),
              explainRegexAction(pattern, flags),
            ]}
          />
        </div>
      </div>

      {syntax && (
        <Notice tone="error">
          <p className="font-semibold">{t(syntax.message)}</p>
          <p className="mt-1 font-mono text-[11px] text-ink-soft">{t("Engine message: {message}", { message: syntax.raw })}</p>
        </Notice>
      )}
      {run.error && job && <Notice tone="error">{errorText(run.error, t)}</Notice>}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={msg("Text")}
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-560px),560px)]"
          actions={
            <>
              <button type="button" onClick={() => setText(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <FileUp size={13} /> {t("Open")}
              </button>
              <button type="button" onClick={() => setText("")} disabled={!text} aria-label={t("Clear text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            aria-label={t("Text to search")}
            placeholder={t("Paste text, logs, HTML or CSV. Every match is extracted on the right.")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={
            <span className="inline-flex items-center gap-2">
              {result ? t("{count} extracted", { count: num(result.values.length) }) : t("Extracted")}
              {run.busy && job && <Loader2 size={13} className="animate-spin" aria-label={t("Running")} />}
            </span>
          }
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-560px),560px)]"
          actions={
            <>
              <DownloadButton data={output} fileName={`matches.${ext}`} mime={mime} />
              <CopyButton text={output} />
            </>
          }
        >
          <textarea
            readOnly
            value={output}
            aria-label={t("Extracted matches")}
            placeholder={t("Matches appear here.")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
      </div>

      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted" aria-live="polite">
        {result
          ? `${result.total === 1 ? t("{count} match found", { count: num(1) }) : t("{count} matches found", { count: num(result.total) })}${unique ? ` · ${t("{count} unique", { count: num(result.values.length) })}` : ""}${result.truncated ? ` · ${t("stopped at 100,000")}` : ""}`
          : t("Paste text to extract matches")}
        {groupOptions.length ? ` · ${t("groups: {list}", { list: groupOptions.join(", ") })}` : ""}
        {" · "}{t("runs in your browser")}
      </p>

      <input
        ref={fileRef}
        type="file"
        accept=".txt,.log,.csv,.json,.html,.md,.xml,text/*"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setText(await f.text());
          e.target.value = "";
        }}
      />
    </Workbench>
  );
}
