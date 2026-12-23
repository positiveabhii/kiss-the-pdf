"use client";

import { CircleCheck, CloudDownload, Loader2 } from "lucide-react";
import { useOnline } from "@/hooks/use-online";
import { saveAllForOffline, useOfflineSave, useOfflineSupported } from "./offline-store";
import { useToolIndex } from "@/components/tool-index-provider";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/locales";

/**
 * Compact "Make all tools available offline" row for the tool directory.
 * Hidden in development and on browsers without service workers.
 */
export function OfflineSaveCard() {
  const index = useToolIndex();
  const supported = useOfflineSupported();
  const online = useOnline();
  const { phase, done, total, failed, error, savedAt } = useOfflineSave();
  const t = useT();
  const locale = useLocale();
  if (!supported) return null;

  const running = phase === "running";
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const problem = phase === "done" && (error !== null || failed.length > 0);
  const saved = savedAt !== null && !problem;

  let status: string;
  if (running) status = total > 0 ? t("Saving {done} of {total} files…", { done, total }) : t("Preparing…");
  else if (error) status = t(error);
  else if (problem) status = t("{failed} of {total} files couldn't be saved. Check your connection and try again.", { failed: failed.length, total });
  else if (saved)
    status = t("Saved on this device on {date}. AI tools still need a connection.", { date: new Date(savedAt).toLocaleDateString(LOCALE_INFO[locale].tag) });
  else status = t("Save every tool to this device so it works without a connection. AI tools still need a connection.");

  return (
    <section aria-label={t("Offline use")} className="flex flex-col gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className={`kp-tile h-9 w-9 shrink-0 ${saved ? "bg-mint" : "bg-butter"}`}>
          {saved ? <CircleCheck size={16} aria-hidden="true" /> : <CloudDownload size={16} aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[13px] font-bold text-ink">{saved ? t("Tools available offline") : t("Use the tools offline")}</p>
          <p className="text-xs leading-relaxed text-ink-soft" role="status">
            {status}
          </p>
          {running && total > 0 && (
            <div
              className="mt-1.5 h-2 w-full max-w-sm overflow-hidden rounded-full border border-ink bg-cream"
              role="progressbar"
              aria-label={t("Saving tools for offline use")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="h-full bg-violet transition-[width]" style={{ width: `${percent}%` }} />
            </div>
          )}
          {problem && failed.length > 0 && (
            <details className="mt-1 text-[11px] text-ink-muted">
              <summary className="cursor-pointer font-semibold">{t("Show what failed")}</summary>
              <ul className="mt-1 max-h-24 overflow-y-auto font-mono">
                {failed.slice(0, 50).map((url) => (
                  <li key={url} className="truncate">
                    {url}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => void saveAllForOffline(index)}
        disabled={running || !online}
        className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-butter px-3 font-display text-[13px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
      >
        {running ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <CloudDownload size={14} aria-hidden="true" />}
        {running ? `${percent}%` : !online ? t("Connect to save") : problem ? t("Try again") : saved ? t("Update offline copy") : t("Make all tools available offline")}
      </button>
    </section>
  );
}
