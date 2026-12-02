"use client";

import { Loader2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";

interface ToolProcessingStateProps {
  message: string;
  progress?: { current: number; total: number };
  onCancel?: () => void;
}

export function ToolProcessingState({ message, progress, onCancel }: ToolProcessingStateProps) {
  const { t } = useI18n();
  const pct = progress && progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : null;
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center" aria-live="polite">
      <span className="kp-tile mb-5 h-14 w-14 rounded-2xl bg-lilac shadow-chunky">
        <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
      </span>
      <p className="font-display text-lg font-extrabold tracking-tight text-ink">{message}</p>
      {progress ? (
        <>
          <p className="mt-1.5 font-mono text-xs font-semibold text-ink-soft">
            {t("processing.page", { current: progress.current, total: progress.total })}
          </p>
          <div className="mt-3 h-3 w-64 max-w-full overflow-hidden rounded-full border-2 border-ink bg-white">
            <div className="h-full bg-violet transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        </>
      ) : (
        <p className="mt-1.5 font-mono text-xs text-ink-muted">{t("processing.working")}</p>
      )}
      {onCancel && (
        <button type="button" onClick={onCancel} className="kp-btn-secondary mt-6 !px-4 !py-2 text-xs">
          <X size={13} aria-hidden="true" />
          {t("common.cancel")}
        </button>
      )}
    </div>
  );
}
