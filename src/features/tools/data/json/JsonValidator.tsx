"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AlignLeft, Minimize2, Wand2 } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { FIX_LABELS, validateJson } from "./validate";
import { HeaderButton, JsonInput, PANE_HEIGHT } from "./JsonInput";
import { AiAssist } from "../../ai-kit/AiAssist";
import { explainJsonAction, fixJsonAction } from "./json-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `{
  // Settings exported from an editor
  name: 'KissThePDF',
  "version": 2,
  "features": ["merge", "split", "compress",],
  "beta": True,
}`;

/** Lines around the error with a caret under the column. */
function Snippet({ text, line, column }: { text: string; line: number; column: number }) {
  const lines = text.split(/\r?\n/);
  const from = Math.max(1, line - 2);
  const to = Math.min(lines.length, line + 1);
  const width = String(to).length;
  const rows: React.ReactNode[] = [];
  for (let l = from; l <= to; l++) {
    const content = lines[l - 1] ?? "";
    const shown = content.length > 160 ? (column > 120 && l === line ? "…" + content.slice(column - 100, column + 50) : content.slice(0, 160) + "…") : content;
    const caretCol = content.length > 160 && column > 120 ? 101 : column;
    rows.push(
      <div key={l} className={l === line ? "bg-coral-soft" : undefined}>
        <span className="select-none pr-3 text-ink-muted">{String(l).padStart(width)}</span>
        {shown || " "}
      </div>
    );
    if (l === line) {
      rows.push(
        <div key="caret" className="text-coral" aria-hidden="true">
          <span className="select-none pr-3">{" ".repeat(width)}</span>
          {" ".repeat(Math.max(0, caretCol - 1))}^
        </div>
      );
    }
  }
  return <pre className="kp-scroll overflow-x-auto rounded-lg border-2 border-ink bg-white p-2 font-mono text-[12px] leading-relaxed text-ink">{rows}</pre>;
}

export default function JsonValidator() {
  const t = useT();
  const [text, setText] = useState("");
  const deferred = useDeferredValue(text);
  const result = useMemo(() => (deferred.trim() ? validateJson(deferred, t) : null), [deferred, t]);

  const pretty = (indent: number | undefined) => {
    if (result?.ok) setText(JSON.stringify(result.value, null, indent));
  };

  return (
    <div className="grid w-full gap-3 text-left lg:grid-cols-2">
      <JsonInput id="jv-input" value={text} onChange={setText} sample={SAMPLE} invalid={result ? !result.ok : false} placeholder={msg("Paste JSON to validate, or drop a .json file here.")} />

      <Panel
        title={msg("Result")}
        className={PANE_HEIGHT}
        bodyClassName="kp-scroll overflow-auto space-y-3"
        actions={
          <>
            {result?.ok && (
              <>
                <HeaderButton onClick={() => pretty(2)}>
                  <AlignLeft size={13} /> {t("Format")}
                </HeaderButton>
                <HeaderButton onClick={() => pretty(undefined)}>
                  <Minimize2 size={13} /> {t("Minify")}
                </HeaderButton>
              </>
            )}
            <AiAssist
      className="px-2.5 py-1 text-xs shadow-none"
              title={msg("AI: fix or explain JSON")}
              actions={
                result && !result.ok
                  ? [fixJsonAction(deferred, `${result.message}${result.line ? ` (line ${result.line}, column ${result.column})` : ""}`, setText), explainJsonAction(deferred)]
                  : [explainJsonAction(deferred)]
              }
            />
          </>
        }
      >
        {!result && <p className="text-sm text-ink-muted">{t("Paste JSON on the left. It is checked as you type, and any error is shown here with its line and column.")}</p>}

        {result?.ok && (
          <>
            <ResultHero label={msg("Result")} value={t("Valid JSON")} sub={`${bytes(new TextEncoder().encode(deferred).length)} · ${result.stats.rootType === "array" ? t("top level is an array") : result.stats.rootType === "object" ? t("top level is an object") : t("top level is a {type}", { type: result.stats.rootType })}`} tone="bg-mint" />
            <StatGrid
              columns={2}
              items={[
                { label: msg("Keys"), value: num(result.stats.keys, 0), copy: false },
                { label: msg("Values"), value: num(result.stats.values, 0), copy: false },
                { label: msg("Objects / arrays"), value: `${num(result.stats.objects, 0)} / ${num(result.stats.arrays, 0)}`, copy: false },
                { label: msg("Max depth"), value: num(result.stats.depth, 0), copy: false },
              ]}
            />
            {result.warnings.map((w) => (
              <Notice key={w} tone="warning">
                {w}
              </Notice>
            ))}
          </>
        )}

        {result && !result.ok && (
          <>
            <ResultHero label={msg("Result")} value={t("Invalid JSON")} sub={result.line ? t("Line {line}, column {column}", { line: String(result.line), column: String(result.column) }) : undefined} tone="bg-coral" />
            <Notice tone="error">{result.message}</Notice>
            {result.line > 0 && <Snippet text={deferred} line={result.line} column={result.column} />}
            {result.hints.length > 0 && (
              <div className="space-y-1.5">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Likely causes")}</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                  {result.hints.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
            {result.repaired && (
              <div className="space-y-2 rounded-lg border-2 border-ink bg-butter-soft p-3">
                <p className="text-sm font-semibold text-ink">{t("This can be repaired automatically:")}</p>
                <ul className="list-disc space-y-0.5 pl-5 text-xs text-ink">
                  {result.repaired.fixes.map((f) => (
                    <li key={f}>{t(FIX_LABELS[f])}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setText(JSON.stringify(JSON.parse(result.repaired!.text), null, 2))}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    <Wand2 size={15} /> {t("Fix JSON")}
                  </button>
                  <CopyButton text={() => JSON.stringify(JSON.parse(result.repaired!.text), null, 2)} label={msg("Copy fixed JSON")} />
                </div>
              </div>
            )}
          </>
        )}
      </Panel>
    </div>
  );
}
