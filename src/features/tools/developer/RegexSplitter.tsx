"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser, Loader2, Sparkles } from "lucide-react";
import { Checkbox, Field, NumberInput, Notice, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { compileRegex, RegexSyntaxError, toCsv, type DelimiterMode, type RegexJob, type SplitOptions } from "./regex-core";
import { useRegexJob } from "./regex-runner";
import { PatternInput } from "./regex-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const SAMPLE = "apples, bananas;cherries |  dates,,elderberries ; figs";

const DELIMITERS: { value: DelimiterMode; label: string; help: string }[] = [
  { value: "drop", label: msg("Remove them"), help: msg("Delimiters are dropped, like String.split without capture groups.") },
  { value: "separate", label: msg("Keep as separate items"), help: msg("Each delimiter becomes its own item between the pieces.") },
  { value: "previous", label: msg("Attach to the piece before"), help: msg("Useful for sentences: the . ! or ? stays at the end of each sentence.") },
  { value: "next", label: msg("Attach to the piece after"), help: msg("Useful for headings or markers that start each section.") },
  { value: "groups", label: msg("Insert capture groups (String.split)"), help: msg("Exactly what JavaScript's String.split does: the text of every capture group in the delimiter pattern is inserted between pieces; the rest of the delimiter is dropped.") },
];

type OutFormat = "lines" | "json" | "csv";

/** Split text on a regex or literal delimiter, with limits, kept delimiters and clean-up. */
export default function RegexSplitter() {
  const t = useT();
  const [pattern, setPattern] = useState("\\s*[,;|]\\s*");
  const [flags, setFlags] = useState("");
  const [literal, setLiteral] = useState(false);
  const [text, setText] = useState("");
  const [maxSplits, setMaxSplits] = useState(0);
  const [delimiters, setDelimiters] = useState<DelimiterMode>("drop");
  const [trim, setTrim] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [format, setFormat] = useState<OutFormat>("lines");

  const dPattern = useDeferredValue(pattern);
  const dText = useDeferredValue(text);
  // g and y are set by the splitter itself.
  const useFlags = flags.replace(/[gyd]/g, "");

  const syntax = useMemo(() => {
    if (!dPattern || literal) return null;
    try {
      compileRegex(dPattern, useFlags);
      return null;
    } catch (e) {
      return e as RegexSyntaxError;
    }
  }, [dPattern, useFlags, literal]);

  const options: SplitOptions = useMemo(() => ({ literal, maxSplits, delimiters, trim, removeEmpty }), [literal, maxSplits, delimiters, trim, removeEmpty]);
  const job = useMemo<RegexJob | null>(
    () => (dPattern && !syntax && dText ? { kind: "split", source: dPattern, flags: literal ? "" : useFlags, text: dText, options } : null),
    [dPattern, useFlags, dText, options, syntax, literal]
  );
  const run = useRegexJob<string[]>(job);
  const pieces = job ? run.data : null;
  const output = !pieces
    ? ""
    : format === "json"
      ? JSON.stringify(pieces, null, 2)
      : format === "csv"
        ? toCsv(["index", "piece"], pieces.map((p, i) => [String(i + 1), p]))
        : pieces.join("\n");
  const ext = format === "json" ? "json" : format === "csv" ? "csv" : "txt";

  return (
    <Workbench className="space-y-3">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="flex flex-wrap items-end gap-3">
          <SegmentedControl
            label={msg("Split on")}
            size="sm"
            value={literal ? "text" : "regex"}
            onChange={(v) => setLiteral(v === "text")}
            options={[
              { value: "regex", label: msg("Regex") },
              { value: "text", label: msg("Plain text") },
            ]}
          />
          <div className="min-w-0 flex-[1_1_380px]">
            {literal ? (
              <Field label={msg("Delimiter text")} htmlFor="rxs-pattern">
                <input
                  id="rxs-pattern"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  spellCheck={false}
                  placeholder={t("e.g. , or ||")}
                  className="w-full rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-[14px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                />
              </Field>
            ) : (
              <Field label={msg("Delimiter pattern (JavaScript regex)")} htmlFor="rxs-pattern">
                <PatternInput id="rxs-pattern" pattern={pattern} flags={flags} onPattern={setPattern} onFlags={setFlags} invalid={!!syntax} placeholder={msg("e.g. \\s*,\\s*")} allowedFlags={["i", "m", "s", "u", "v"]} />
              </Field>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <Field label={msg("Delimiters")} htmlFor="rxs-delims">
            <Select id="rxs-delims" value={delimiters} onChange={setDelimiters} options={DELIMITERS.map(({ value, label }) => ({ value, label }))} />
          </Field>
          <Field label={msg("Max splits (0 = all)")} htmlFor="rxs-max">
            <NumberInput id="rxs-max" value={maxSplits} min={0} step={1} onChange={(v) => setMaxSplits(Math.max(0, Math.floor(v)))} />
          </Field>
          <SegmentedControl
            label={msg("Output")}
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: "lines", label: msg("Lines") },
              { value: "json", label: msg("JSON array") },
              { value: "csv", label: "CSV" },
            ]}
          />
          <div className="flex flex-wrap gap-x-4 gap-y-1 pb-2">
            <Checkbox id="rxs-trim" label={msg("Trim each piece")} checked={trim} onChange={setTrim} />
            <Checkbox id="rxs-empty" label={msg("Remove empty pieces")} checked={removeEmpty} onChange={setRemoveEmpty} />
          </div>
        </div>
        <p className="text-[11.5px] text-ink-muted">
          {t(DELIMITERS.find((d) => d.value === delimiters)?.help ?? "")}
          {maxSplits > 0 ? ` ${maxSplits === 1 ? t("After {count} split the rest of the text stays in the last piece.", { count: maxSplits }) : t("After {count} splits the rest of the text stays in the last piece.", { count: maxSplits })}` : ""}
        </p>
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
            aria-label={t("Text to split")}
            placeholder={t("Paste the text to split.")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <Panel
          title={
            <span className="inline-flex items-center gap-2">
              {pieces ? (pieces.length === 1 ? t("{count} piece", { count: num(1) }) : t("{count} pieces", { count: num(pieces.length) })) : t("Pieces")}
              {run.busy && job && <Loader2 size={13} className="animate-spin" aria-label={t("Running")} />}
            </span>
          }
          bodyClassName="p-0"
          className="h-[clamp(220px,calc(100dvh-560px),560px)]"
          actions={
            <>
              <DownloadButton data={output} fileName={`split.${ext}`} mime={format === "json" ? "application/json" : format === "csv" ? "text/csv;charset=utf-8" : undefined} />
              <CopyButton text={output} />
            </>
          }
        >
          {format === "lines" && pieces ? (
            <ol className="kp-scroll h-full overflow-auto font-mono text-[13px]">
              {pieces.map((p, i) => (
                <li key={i} className="flex gap-3 border-b border-ink/10 px-3 py-1 odd:bg-white even:bg-cream/60">
                  <span className="w-8 shrink-0 text-right text-ink-muted">{i + 1}</span>
                  <span className="min-w-0 whitespace-pre-wrap break-all text-ink">{p === "" ? <span className="italic text-ink-muted">{t("empty")}</span> : p}</span>
                </li>
              ))}
            </ol>
          ) : (
            <textarea
              readOnly
              value={output}
              aria-label={t("Split result")}
              placeholder={t("The pieces appear here.")}
              className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
            />
          )}
        </Panel>
      </div>
      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{t("Uses your browser's JavaScript regex engine · nothing is uploaded")}</p>
    </Workbench>
  );
}
