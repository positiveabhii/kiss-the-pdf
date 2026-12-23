"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Notice } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { parseJsonLoc } from "./validate";
import { JsonInput, PANE_HEIGHT } from "./JsonInput";
import { AiAssist } from "../../ai-kit/AiAssist";
import { countJsonPathMatches, writeJsonPathAction, type JsonPathSuggestion } from "./json-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Runs the suggested expression on the current JSON so the count is known before it's used. */
function SuggestionPreview({ s, doc }: { s: JsonPathSuggestion; doc: unknown }) {
  const t = useT();
  const [count, setCount] = useState<number | string | null>(null);
  useEffect(() => {
    let live = true;
    countJsonPathMatches(doc, s.path)
      .then((n) => live && setCount(n))
      .catch((e) => live && setCount(e instanceof Error ? e.message : msg("error")));
    return () => {
      live = false;
    };
  }, [s.path, doc]);
  return (
    <div className="space-y-2 text-sm text-ink">
      <code className="block break-all rounded-md bg-cream px-2 py-1.5 font-mono text-[13px]">{s.path}</code>
      {s.explanation && <p>{s.explanation}</p>}
      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">
        {count === null ? t("Testing on your JSON…") : typeof count === "number" ? (count === 1 ? t("1 match in your JSON") : t("{count} matches in your JSON", { count })) : t("Doesn't run: {error}", { error: t(count) })}
      </p>
    </div>
  );
}

const SAMPLE = JSON.stringify(
  {
    store: {
      book: [
        { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
        { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
        { category: "fiction", author: "Herman Melville", title: "Moby Dick", isbn: "0-553-21311-3", price: 8.99 },
        { category: "fiction", author: "J. R. R. Tolkien", title: "The Lord of the Rings", isbn: "0-395-19395-8", price: 22.99 },
      ],
      bicycle: { color: "red", price: 19.95 },
    },
  },
  null,
  2
);

const EXAMPLES: { expr: string; label: string }[] = [
  { expr: "$.store.book[*].author", label: msg("All authors") },
  { expr: "$..price", label: msg("Every price") },
  { expr: "$.store.book[?(@.price < 10)]", label: msg("Filter by price") },
  { expr: "$.store.book[?(@.isbn)].title", label: msg("Has a key") },
  { expr: "$.store.book[-1:]", label: msg("Last item") },
  { expr: "$.store.book[0,1]", label: msg("First two") },
  { expr: "$..book.length", label: msg("Array length") },
  { expr: "$.store.*~", label: msg("Property names") },
];

type Match = { path: string; pointer: string; value: unknown };

/** Test JSONPath expressions against your JSON, live. */
export default function JsonPathTester() {
  const t = useT();
  const [text, setText] = useState(SAMPLE);
  const [expr, setExpr] = useState("$.store.book[*].author");
  const [tab, setTab] = useState<"values" | "paths">("values");
  const dText = useDeferredValue(text);
  const dExpr = useDeferredValue(expr);
  const [result, setResult] = useState<{ matches?: Match[]; error?: string; jsonError?: string }>({});

  const doc = useMemo(() => {
    if (!dText.trim()) return { empty: true as const };
    try {
      return { value: parseJsonLoc(dText, t) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [dText, t]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if ("error" in doc) return { jsonError: doc.error };
      if ("empty" in doc || !dExpr.trim()) return {};
      if (!dExpr.trim().startsWith("$")) return { error: t("A JSONPath expression starts with $ (the root), e.g. $.store.book[0].") };
      try {
        const { JSONPath } = await import("jsonpath-plus");
        const raw = JSONPath({ path: dExpr.trim(), json: doc.value as object, resultType: "all", eval: "safe", wrap: true }) as { path: string; pointer: string; value: unknown }[];
        return { matches: raw.map((r) => ({ path: r.path, pointer: r.pointer, value: r.value })) };
      } catch (e) {
        return { error: t("The expression could not be evaluated: {error}", { error: e instanceof Error ? e.message : String(e) }) };
      }
    };
    void run().then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
    };
  }, [doc, dExpr, t]);

  const values = result.matches ? JSON.stringify(result.matches.map((m) => m.value), null, 2) : "";
  const paths = result.matches ? result.matches.map((m) => m.path).join("\n") : "";

  return (
    <div className="w-full space-y-3 text-left">
      <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="jp-expr" className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
            {t("JSONPath expression")}
          </label>
          <AiAssist
            className="px-2.5 py-1 text-xs shadow-none"
            title={msg("AI: write a JSONPath")}
            actions={[{ ...writeJsonPathAction("value" in doc ? doc.value : undefined, setExpr), render: (s: JsonPathSuggestion) => <SuggestionPreview s={s} doc={"value" in doc ? doc.value : undefined} /> }]}
          />
        </div>
        <input
          id="jp-expr"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="$.store.book[*].title"
          className={cn(
            "w-full rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            result.error && "bg-coral-soft"
          )}
        />
        <div className="flex flex-wrap gap-1.5" aria-label={t("Example expressions")}>
          {EXAMPLES.map((x) => (
            <Chip key={x.expr} active={expr === x.expr} onClick={() => setExpr(x.expr)}>
              <span title={x.expr}>{t(x.label)}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <JsonInput id="jp-json" value={text} onChange={setText} sample={SAMPLE} invalid={!!result.jsonError} className="lg:h-[clamp(220px,calc(100dvh-460px),560px)]" />
        <Panel
          title={
            <span className="flex flex-wrap items-center gap-1.5 normal-case tracking-normal">
              <Chip active={tab === "values"} onClick={() => setTab("values")}>
                {t("Values")}
              </Chip>
              <Chip active={tab === "paths"} onClick={() => setTab("paths")}>
                {t("Paths")}
              </Chip>
              {result.matches && <span className="font-mono text-[11px] font-bold text-ink-soft">{result.matches.length === 1 ? t("1 match") : t("{count} matches", { count: num(result.matches.length, 0) })}</span>}
            </span>
          }
          className={cn(PANE_HEIGHT, "lg:h-[clamp(220px,calc(100dvh-460px),560px)]")}
          bodyClassName="kp-scroll overflow-auto p-0"
          actions={result.matches?.length ? <CopyButton text={tab === "values" ? values : paths} /> : undefined}
        >
          <div className="space-y-2 p-3">
            {result.jsonError && <Notice tone="error">{result.jsonError}</Notice>}
            {result.error && <Notice tone="error">{result.error}</Notice>}
            {result.matches && result.matches.length === 0 && <p className="text-sm text-ink-muted">{t("No matches. Check key names (they are case-sensitive) or try $..key to search at any depth.")}</p>}
            {result.matches && result.matches.length > 0 && tab === "values" && <pre className="whitespace-pre font-mono text-[12.5px] leading-relaxed text-ink">{values}</pre>}
            {result.matches && result.matches.length > 0 && tab === "paths" && (
              <ul className="space-y-1">
                {result.matches.slice(0, 2000).map((m, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-2 rounded-md border border-ink/20 px-2 py-1">
                    <code className="min-w-0 flex-1 break-all font-mono text-[12px] text-ink">{m.path}</code>
                    <span className="hidden shrink-0 font-mono text-[11px] text-ink-muted sm:inline">{m.pointer}</span>
                    <CopyButton text={m.path} size="icon" label={t("Copy {label}", { label: m.path })} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
