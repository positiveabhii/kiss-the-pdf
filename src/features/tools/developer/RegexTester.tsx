"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser, Loader2, Sparkles } from "lucide-react";
import { Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { compileRegex, parseRegexLiteral, RegexSyntaxError, toCsv, type RegexJob, type TestJobResult } from "./regex-core";
import { useRegexJob } from "./regex-runner";
import { GROUP_TEXT_TONES, HighlightTextarea, MatchValue, PatternInput } from "./regex-ui";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { explainRegexAction, writeRegexAction } from "./regex-ai";

const SAMPLE = {
  pattern: "(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>\\d{2})",
  flags: "g",
  text: "Invoice 2024-03-15 was paid on 2024-04-02.\nThe contract runs from 2023-11-01 to 2025-10-31.\nNot a date: 2024-13-40 or 24-03-15.",
  replacement: "$<day>/$<month>/$<year>",
};

const MAX_MATCHES = 10000;

const CHEATSHEET: [string, [string, string][]][] = [
  [
    "Characters",
    [
      [".", "Any character except a line break (with s: any)"],
      ["\\d \\D", "Digit 0–9 / not a digit"],
      ["\\w \\W", "Word character [A-Za-z0-9_] / not one"],
      ["\\s \\S", "Whitespace / not whitespace"],
      ["[abc]", "Any one of a, b or c"],
      ["[^abc]", "Any character except a, b, c"],
      ["[a-z]", "Any character in the range"],
      ["\\p{L}", "Any Unicode letter (needs u or v)"],
      ["\\. \\* \\\\", "Escaped literal . * \\"],
    ],
  ],
  [
    "Anchors",
    [
      ["^ $", "Start / end of text (of each line with m)"],
      ["\\b \\B", "Word boundary / not a boundary"],
    ],
  ],
  [
    "Quantifiers",
    [
      ["* + ?", "0 or more / 1 or more / 0 or 1"],
      ["{3} {2,} {2,5}", "Exactly 3 / 2 or more / 2 to 5"],
      ["*? +? ??", "Lazy: as few as possible"],
    ],
  ],
  [
    "Groups",
    [
      ["(abc)", "Capture group, $1 in replacements"],
      ["(?<name>abc)", "Named group, $<name>"],
      ["(?:abc)", "Group without capturing"],
      ["\\1 \\k<name>", "Back-reference to a group"],
      ["a|b", "a or b"],
    ],
  ],
  [
    "Lookaround",
    [
      ["(?=abc)", "Followed by abc"],
      ["(?!abc)", "Not followed by abc"],
      ["(?<=abc)", "Preceded by abc"],
      ["(?<!abc)", "Not preceded by abc"],
    ],
  ],
  [
    "Replacement",
    [
      ["$1 $<name>", "Text of a group"],
      ["$&", "The whole match"],
      ["$` $'", "Text before / after the match"],
      ["$$", "A literal $"],
    ],
  ],
];

type Tab = "matches" | "result" | "cheatsheet";

/** Live JavaScript regex tester: highlights, match table, replace preview, plain-language errors. */
export default function RegexTester({ mode = "match" }: { mode?: string }) {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [replaceMode, setReplaceMode] = useState(mode === "replace");
  const [replacement, setReplacement] = useState("");
  const [tab, setTab] = useState<Tab>(mode === "replace" ? "result" : "matches");

  const dPattern = useDeferredValue(pattern);
  const dFlags = useDeferredValue(flags);
  const dText = useDeferredValue(text);
  const dReplacement = useDeferredValue(replacement);

  const compiled = useMemo(() => {
    if (!dPattern) return { error: null as RegexSyntaxError | null };
    try {
      compileRegex(dPattern, dFlags);
      return { error: null };
    } catch (e) {
      return { error: e as RegexSyntaxError };
    }
  }, [dPattern, dFlags]);

  const job = useMemo<RegexJob | null>(
    () =>
      dPattern && !compiled.error
        ? { kind: "test", source: dPattern, flags: dFlags, text: dText, replacement: replaceMode ? dReplacement : null, max: MAX_MATCHES }
        : null,
    [dPattern, dFlags, dText, dReplacement, replaceMode, compiled.error]
  );
  const run = useRegexJob<TestJobResult>(job);
  const result = job ? run.data : null;
  const fresh = !!job && run.job === job;
  const highlightMatches = fresh && result && run.job?.kind === "test" && run.job.text === text ? result.matches : null;
  const groupCount = result ? result.names.length - 1 : 0;

  const literal = (v: string) => {
    const lit = parseRegexLiteral(v);
    if (!lit) return false;
    setPattern(lit.source);
    setFlags(lit.flags);
    return true;
  };

  const loadSample = () => {
    setPattern(SAMPLE.pattern);
    setFlags(SAMPLE.flags);
    setText(SAMPLE.text);
    setReplacement(SAMPLE.replacement);
  };

  const headers = ["#", "Index", "Match", ...Array.from({ length: groupCount }, (_, i) => (result?.names[i + 1] ? `${i + 1} ${result.names[i + 1]}` : `${i + 1}`))];
  const csv = () =>
    result
      ? toCsv(
          ["n", "index", "end", "match", ...Array.from({ length: groupCount }, (_, i) => result.names[i + 1] ?? `group ${i + 1}`)],
          result.matches.map((m, i) => [String(i + 1), String(m.index), String(m.end), m.text, ...m.groups.slice(1).map((g) => g ?? "")])
        )
      : "";

  const status = !pattern
    ? "Enter a pattern to start."
    : compiled.error
      ? "Pattern has an error."
      : result
        ? `${num(result.matches.length)} match${result.matches.length === 1 ? "" : "es"}${result.truncated ? ` (stopped at ${num(MAX_MATCHES)})` : ""} · ${groupCount} group${groupCount === 1 ? "" : "s"}${!flags.includes("g") && !flags.includes("y") ? " · first match only (add g for all)" : ""}`
        : "";

  return (
    <Workbench className="space-y-3">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-[1_1_420px]">
            <Field label="Regular expression (JavaScript)" htmlFor="rx-pattern">
              <PatternInput id="rx-pattern" pattern={pattern} flags={flags} onPattern={setPattern} onFlags={setFlags} onLiteral={literal} invalid={!!compiled.error} />
            </Field>
          </div>
          <SegmentedControl
            label="Mode"
            size="sm"
            value={replaceMode ? "replace" : "match"}
            onChange={(v) => {
              setReplaceMode(v === "replace");
              setTab(v === "replace" ? "result" : "matches");
            }}
            options={[
              { value: "match", label: "Match" },
              { value: "replace", label: "Replace" },
            ]}
          />
          <AiAssist
            title="AI regex assist"
            initialAction={pattern ? "explain" : "write"}
            actions={[
              writeRegexAction({
                sampleText: text,
                apply: (r) => {
                  setPattern(r.pattern);
                  setFlags(r.flags);
                },
              }),
              explainRegexAction(pattern, flags),
            ]}
          />
        </div>
        {replaceMode && (
          <Field label="Replace with" htmlFor="rx-replace" hint="Use $1 or $<name> for groups, $& for the whole match, $$ for a dollar sign.">
            <TextInput id="rx-replace" value={replacement} onChange={(e) => setReplacement(e.target.value)} placeholder="e.g. $<day>/$<month>/$<year>" spellCheck={false} className="font-mono" />
          </Field>
        )}
      </div>

      {compiled.error && (
        <Notice tone="error">
          <p className="font-semibold">{compiled.error.message}</p>
          <p className="mt-1 font-mono text-[11px] text-ink-soft">Engine message: {compiled.error.raw}</p>
        </Notice>
      )}
      {run.error && job && <Notice tone="error">{run.error}</Notice>}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title="Test string"
          bodyClassName="p-0"
          className="h-[clamp(240px,calc(100dvh-470px),560px)]"
          actions={
            <>
              <button type="button" onClick={loadSample} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> Sample
              </button>
              <button type="button" onClick={() => setText("")} disabled={!text} aria-label="Clear test string" className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <HighlightTextarea id="rx-text" value={text} onChange={setText} matches={highlightMatches} label="Test string" placeholder="Paste the text to search. Matches are highlighted as you type." />
        </Panel>

        <Panel
          title={
            <span className="inline-flex items-center gap-2">
              {tab === "matches" ? "Matches" : tab === "result" ? "Replace result" : "Cheat sheet"}
              {run.busy && job && <Loader2 size={13} className="animate-spin" aria-label="Running" />}
            </span>
          }
          bodyClassName="p-0"
          className="h-[clamp(240px,calc(100dvh-470px),560px)]"
          actions={
            <>
              <div className="flex gap-1" role="tablist" aria-label="Result view">
                {(
                  [
                    ["matches", "Matches"],
                    ...(replaceMode ? [["result", "Result"]] : []),
                    ["cheatsheet", "Reference"],
                  ] as [Tab, string][]
                ).map(([t, label]) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={cn("rounded-md px-2 py-1 text-xs font-bold", tab === t ? "bg-ink text-white" : "text-ink hover:bg-butter-soft")}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tab === "matches" && result && result.matches.length > 0 && <DownloadButton data={csv} fileName="regex-matches.csv" mime="text/csv;charset=utf-8" label="CSV" />}
              {tab === "result" && result?.replaced && <CopyButton text={result.replaced.output} />}
            </>
          }
        >
          {tab === "cheatsheet" ? (
            <div className="kp-scroll h-full overflow-auto p-3">
              <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
                {CHEATSHEET.map(([title, rows]) => (
                  <div key={title}>
                    <h3 className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{title}</h3>
                    <dl className="space-y-0.5 text-[12px]">
                      {rows.map(([k, v]) => (
                        <div key={k} className="flex gap-2">
                          <dt className="w-[92px] shrink-0 font-mono font-bold text-violet">{k}</dt>
                          <dd className="text-ink-soft">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === "result" ? (
            <pre className="kp-scroll h-full overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-[13px] leading-relaxed text-ink">
              {result?.replaced ? result.replaced.output || <span className="text-ink-muted">The result is empty.</span> : <span className="text-ink-muted">Enter a pattern and some text to preview the replacement.</span>}
            </pre>
          ) : result && result.matches.length > 0 ? (
            <div className="kp-scroll h-full overflow-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-butter-soft">
                  <tr>
                    {headers.map((h, i) => (
                      <th key={h} scope="col" className={cn("whitespace-nowrap border-b-2 border-ink px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wide", i >= 3 ? GROUP_TEXT_TONES[(i - 3) % GROUP_TEXT_TONES.length] : "text-ink")}>
                        {i >= 3 ? `$${h}` : h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.matches.slice(0, 1000).map((m, i) => (
                    <tr key={i} className="border-b border-ink/10 align-top odd:bg-white even:bg-cream/60">
                      <td className="px-2.5 py-1 font-mono text-ink-muted">{i + 1}</td>
                      <td className="whitespace-nowrap px-2.5 py-1 font-mono text-ink-muted">
                        {m.index}–{m.end}
                      </td>
                      <td className="max-w-[260px] px-2.5 py-1 font-mono text-ink">
                        <MatchValue value={m.text} />
                      </td>
                      {m.groups.slice(1).map((g, j) => (
                        <td key={j} className="max-w-[200px] px-2.5 py-1 font-mono text-ink">
                          <MatchValue value={g} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.matches.length > 1000 && <p className="p-3 text-xs text-ink-muted">Showing the first 1,000 of {num(result.matches.length)} matches. The CSV has all of them.</p>}
            </div>
          ) : (
            <p className="p-3 text-sm text-ink-muted">{!pattern ? "Matches and their capture groups appear here." : compiled.error ? "Fix the pattern to see matches." : result ? "No match." : ""}</p>
          )}
        </Panel>
      </div>

      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted" aria-live="polite">
        {status} · JavaScript (ECMAScript) engine, runs in your browser
        {result?.replaced ? ` · ${num(result.replaced.count)} replaced` : ""}
      </p>
    </Workbench>
  );
}
