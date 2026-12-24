"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { Eraser, MonitorSmartphone } from "lucide-react";
import { Field, Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, DataTable, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { bulkRows, parseUa, SAMPLE_UAS, summarizeUa, UA_COLUMNS } from "./ua-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const textareaClass =
  "kp-scroll w-full resize-none rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-[12.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Parse any user agent string (or many) into browser, engine, OS and device. */
export default function UserAgentParser() {
  const t = useT();
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [ua, setUa] = useState(() => navigator.userAgent);
  const [bulk, setBulk] = useState(() => SAMPLE_UAS.map((s) => s.ua).join("\n"));
  const deferredUa = useDeferredValue(ua);
  const deferredBulk = useDeferredValue(bulk);
  const parsed = useMemo(() => parseUa(deferredUa, t), [deferredUa, t]);
  const rows = useMemo(() => (mode === "bulk" ? bulkRows(deferredBulk, t) : []), [mode, deferredBulk, t]);
  const isMine = ua.trim() === navigator.userAgent;

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          label={msg("Mode")}
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "single", label: msg("One user agent") },
            { value: "bulk", label: msg("Bulk (one per line)") },
          ]}
        />
        {mode === "single" && (
          <button
            type="button"
            onClick={() => setUa(navigator.userAgent)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
          >
            <MonitorSmartphone size={13} /> {t("Use my user agent")}
          </button>
        )}
      </div>

      {mode === "single" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-3">
            <Field label={msg("User agent string")} htmlFor="ua-input">
              <div className="relative">
                <textarea id="ua-input" rows={5} value={ua} onChange={(e) => setUa(e.target.value)} spellCheck={false} placeholder="Mozilla/5.0 (…)" className={`${textareaClass} pr-9`} />
                <button type="button" onClick={() => setUa("")} disabled={!ua} aria-label={t("Clear user agent")} className="absolute right-2 top-2 rounded-md bg-white p-1 text-ink hover:bg-butter-soft disabled:opacity-30">
                  <Eraser size={14} />
                </button>
              </div>
            </Field>
            <div>
              <p className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Samples")}</p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_UAS.map((s) => (
                  <Chip key={s.label} active={ua === s.ua} onClick={() => setUa(s.ua)}>
                    {s.label}
                  </Chip>
                ))}
              </div>
            </div>
            {isMine && (
              <Notice>
                {rich(t("This is your own browser's user agent. For screen size, time zone and feature support, see <a>What Is My Browser</a>."), {
                  a: (c) => (
                    <Link href="/browser-info" className="font-bold underline">
                      {c}
                    </Link>
                  ),
                })}
              </Notice>
            )}
          </div>

          <div className="min-w-0 space-y-3">
            {ua.trim() ? (
              <>
                <ResultHero label={parsed.bot ? msg("Bot or command-line client") : msg("Detected")} value={summarizeUa(parsed, t)} tone={parsed.bot ? "bg-sky" : "bg-butter"} />
                <StatGrid
                  columns={2}
                  items={[
                    { label: msg("Browser"), value: parsed.browser || t("Unknown") },
                    { label: msg("Browser version"), value: parsed.browserVersion || "—" },
                    { label: msg("Engine"), value: [parsed.engine, parsed.engineVersion].filter(Boolean).join(" ") || "—" },
                    { label: msg("Operating system"), value: parsed.os || "—" },
                    { label: msg("OS version"), value: parsed.osVersionName ? `${parsed.osVersion} (${parsed.osVersionName})` : parsed.osVersion || "—" },
                    { label: msg("Device type"), value: parsed.platform || "—" },
                    { label: msg("Vendor"), value: parsed.vendor || "—" },
                    { label: msg("Model"), value: parsed.model || "—" },
                  ]}
                />
                {parsed.reduced && (
                  <Notice tone="warning">
                    {parsed.os === "Windows"
                      ? t("This is a reduced user agent: Chromium browsers now send only the major version (the rest is 0.0.0) and a frozen OS version, so Windows 10 and Windows 11 look identical. Sites that need exact details read User-Agent Client Hints instead.")
                      : t("This is a reduced user agent: Chromium browsers now send only the major version (the rest is 0.0.0) and a frozen OS version, so the OS version shown may be a placeholder. Sites that need exact details read User-Agent Client Hints instead.")}
                  </Notice>
                )}
              </>
            ) : (
              <Notice>{t("Paste a user agent string, pick a sample, or use your own.")}</Notice>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Field label={msg("User agents, one per line")} htmlFor="ua-bulk" hint={msg("Paste a column from your server logs or analytics export.")}>
            <textarea id="ua-bulk" value={bulk} onChange={(e) => setBulk(e.target.value)} spellCheck={false} className={`${textareaClass} h-[clamp(200px,calc(100dvh-380px),560px)]`} />
          </Field>
          <div className="min-w-0">
            {rows.length ? (
              <DataTable caption={rows.length === 1 ? t("1 user agent") : t("{count} user agents", { count: rows.length })} columns={[...UA_COLUMNS.slice(1), UA_COLUMNS[0]]} rows={rows.map((r) => [...r.slice(1), r[0]])} csvName="user-agents.csv" maxHeight="calc(100dvh - 360px)" />
            ) : (
              <Notice>{t("Paste one user agent per line to get a table you can export as CSV.")}</Notice>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
