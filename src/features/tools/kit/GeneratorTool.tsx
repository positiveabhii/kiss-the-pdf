"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { CopyButton, DownloadButton, Panel } from "./ui";
import { useT } from "@/i18n/client";

/**
 * Options → list of generated values (passwords, UUIDs, keys, names…).
 * Generates on mount and whenever `generate` changes (i.e. when options it
 * closes over change); "Regenerate" makes a fresh batch with the same options.
 * Every row is copyable; the whole batch can be copied or downloaded.
 */
export function GeneratorTool({
  generate,
  options,
  title: titleProp,
  actionLabel,
  fileName = "generated.txt",
  mono = true,
  renderItem,
  aside,
}: {
  /** Must be a stable function per option set (wrap in useCallback). May be async. */
  generate: () => string[] | Promise<string[]>;
  options?: React.ReactNode;
  title?: string;
  actionLabel?: string;
  fileName?: string;
  mono?: boolean;
  /** Extra info beside a value (strength meter, entropy…). */
  renderItem?: (value: string, index: number) => React.ReactNode;
  /** Content under the list (explanations, QR preview…). */
  aside?: (values: string[]) => React.ReactNode;
}) {
  const t = useT();
  const title = titleProp ? t(titleProp) : t("Generated");
  const [items, setItems] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    try {
      setItems(await generate());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [generate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- generating the first batch for the current options
    void run();
  }, [run]);

  const all = items.join("\n");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Options")}</h2>
        {options}
        <button
          type="button"
          onClick={run}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <RefreshCw size={16} /> {actionLabel ? t(actionLabel) : t("Regenerate")}
        </button>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title={`${title}${items.length > 1 ? ` · ${items.length}` : ""}`}
          bodyClassName="p-0"
          actions={
            items.length > 1 ? (
              <>
                <DownloadButton data={all} fileName={fileName} />
                <CopyButton text={all} label={t("Copy all")} />
              </>
            ) : undefined
          }
        >
          {error ? (
            <p className="p-3 text-sm font-semibold text-coral">{t(error)}</p>
          ) : (
            <ul className="kp-scroll max-h-[min(55vh,520px)] divide-y-2 divide-ink/10 overflow-auto">
              {items.map((v, i) => (
                <li key={`${i}-${v}`} className="group flex items-center gap-3 px-3 py-2.5">
                  <span className={cn("min-w-0 flex-1 select-all break-all text-[14px] text-ink", mono && "font-mono")}>{v}</span>
                  {renderItem?.(v, i)}
                  <CopyButton text={v} size="icon" />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        {aside?.(items)}
      </div>
    </div>
  );
}
