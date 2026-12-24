"use client";

import { useMemo, useState } from "react";
import { ArrowUp, Eraser, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { KeyValueRows, newRow } from "./KeyValueRows";
import type { Row } from "./request-form";
import { errorText } from "../ui-error";
import { buildUrl, DEFAULT_PORTS, parseUrl, pathSegments, type UrlParts } from "./url-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "https://ann:secret@shop.example.com:8443/products/red%20shoes/?size=9&color=red&color=blue&q=caf%C3%A9+au+lait&utm_source=newsletter#reviews";

type Fields = Omit<UrlParts, "query">;
type State = { fields: Fields; rows: Row[]; note?: string; special: boolean };

function toState(input: string): State {
  const { parts, note, special } = parseUrl(input);
  const { query, ...fields } = parts;
  return { fields, rows: query.map((q) => newRow(q.key, q.value)), note, special };
}

const FIELDS: { key: keyof Fields; label: string; placeholder?: string }[] = [
  { key: "protocol", label: msg("Protocol"), placeholder: "https:" },
  { key: "hostname", label: msg("Host"), placeholder: "example.com" },
  { key: "port", label: msg("Port") },
  { key: "pathname", label: msg("Path"), placeholder: "/" },
  { key: "username", label: msg("Username") },
  { key: "password", label: msg("Password") },
  { key: "hash", label: msg("Fragment (#)") },
];

/** Breaks a URL into its parts, lets you edit any of them, and rebuilds it. */
export default function UrlParser() {
  const t = useT();
  const [input, setInput] = useState(SAMPLE);
  const [state, setState] = useState<State | null>(() => toState(SAMPLE));
  const [error, setError] = useState<string | null>(null);

  const onInput = (v: string) => {
    setInput(v);
    if (!v.trim()) {
      setState(null);
      setError(null);
      return;
    }
    try {
      setState(toState(v));
      setError(null);
    } catch (e) {
      setError(errorText(t, e));
    }
  };

  const rebuilt = useMemo(() => {
    if (!state) return "";
    const query = state.rows.filter((r) => r.enabled !== false && r.key !== "").map((r) => ({ key: r.key, value: r.value, hasValue: true }));
    return buildUrl({ ...state.fields, query });
  }, [state]);

  const setField = (k: keyof Fields, v: string) => setState((s) => (s ? { ...s, fields: { ...s.fields, [k]: v } } : s));
  const origin = state && state.special && state.fields.hostname ? `${state.fields.protocol}//${state.fields.hostname}${state.fields.port ? `:${state.fields.port}` : ""}` : "";
  const defaultPort = state ? DEFAULT_PORTS[state.fields.protocol.toLowerCase()] : undefined;
  const segments = state ? pathSegments(state.fields.pathname) : [];

  return (
    <div className="w-full space-y-3 text-left">
      <Panel
        title="URL"
        bodyClassName="p-0"
        actions={
          <>
            <button type="button" onClick={() => onInput(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> {t("Sample")}
            </button>
            <button type="button" onClick={() => onInput("")} disabled={!input} aria-label={t("Clear URL")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          </>
        }
      >
        <textarea
          value={input}
          onChange={(e) => onInput(e.target.value)}
          rows={2}
          spellCheck={false}
          aria-label={t("URL to parse")}
          placeholder={t("Paste a URL, e.g. https://example.com/path?query=1#section")}
          className="kp-scroll block w-full resize-none break-all bg-white p-3 font-mono text-[13px] text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </Panel>
      {error && <Notice tone="error">{error}</Notice>}
      {state?.note && !error && <Notice>{t(state.note)}</Notice>}

      {state && (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            <Panel title={msg("Parts")} bodyClassName="kp-scroll space-y-2 overflow-auto lg:max-h-[calc(100dvh-420px)] lg:min-h-[220px]">
              {FIELDS.map((f) => (
                <div key={f.key} className="flex items-center gap-2">
                  <label htmlFor={`url-${f.key}`} className="w-[92px] shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    {t(f.label)}
                  </label>
                  <input
                    id={`url-${f.key}`}
                    value={state.fields[f.key]}
                    onChange={(e) => setField(f.key, e.target.value)}
                    placeholder={f.key === "port" && defaultPort ? t("{port} (default)", { port: String(defaultPort) }) : f.placeholder}
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                  />
                  <CopyButton text={state.fields[f.key]} size="icon" label={t("Copy {label}", { label: t(f.label).toLowerCase() })} />
                </div>
              ))}
              <dl className="grid gap-1 border-t border-ink/15 pt-2 text-[12px] text-ink">
                {origin && (
                  <div className="flex gap-2">
                    <dt className="w-[92px] shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("Origin")}</dt>
                    <dd className="min-w-0 break-all font-mono">{origin}</dd>
                  </div>
                )}
                {!state.fields.port && defaultPort && (
                  <div className="flex gap-2">
                    <dt className="w-[92px] shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("Port used")}</dt>
                    <dd className="font-mono">{t("{port} (the default for {protocol}, so it is not written)", { port: String(defaultPort), protocol: state.fields.protocol.replace(":", "") })}</dd>
                  </div>
                )}
                <div className="flex gap-2">
                  <dt className="w-[92px] shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">{t("Segments")}</dt>
                  <dd className="flex min-w-0 flex-wrap gap-1">
                    {segments.length ? (
                      segments.map((s, i) => (
                        <span key={i} className="rounded border border-ink/30 bg-cream px-1.5 font-mono text-[11.5px]">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-ink-muted">{t("none (root path)")}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </Panel>

            <Panel
              title={t("Query parameters ({count})", { count: state.rows.length })}
              actions={<CopyButton text={() => state.rows.map((r) => `${r.key}\t${r.value}`).join("\n")} label={msg("Copy table")} />}
              bodyClassName="kp-scroll overflow-auto lg:max-h-[calc(100dvh-420px)] lg:min-h-[220px]"
            >
              <p className="mb-2 text-[11px] text-ink-muted">{t("Values are shown decoded. Edit, untick or add rows; the URL below is re-encoded for you.")}</p>
              <KeyValueRows idPrefix="url-q" rows={state.rows} onChange={(rows) => setState((s) => (s ? { ...s, rows } : s))} addLabel={msg("Add parameter")} />
            </Panel>
          </div>

          <Panel
            title={msg("Rebuilt URL")}
            actions={
              <>
                <button
                  type="button"
                  onClick={() => onInput(rebuilt)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
                >
                  <ArrowUp size={13} /> {t("Use as input")}
                </button>
                <CopyButton text={rebuilt} />
              </>
            }
          >
            <p className="break-all font-mono text-[13px] text-ink" aria-live="polite">
              {rebuilt}
            </p>
          </Panel>
        </>
      )}
    </div>
  );
}
