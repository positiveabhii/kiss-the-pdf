"use client";

import { Check, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { useT } from "@/i18n/client";

interface ToolSuccessStateProps {
  title: string;
  description?: string;
  primaryAction: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  children?: React.ReactNode;
}

/** The "it worked" moment: celebrate the output and make the download the obvious next step. */
export function ToolSuccessState({
  title,
  description,
  primaryAction,
  secondaryAction,
  children,
}: ToolSuccessStateProps) {
  const t = useT();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-10 text-center">
      <div className="relative mb-5">
        <span className="kp-tile h-16 w-16 -rotate-3 rounded-2xl bg-mint shadow-chunky">
          <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
        </span>
        <span className="kp-sticker absolute -right-7 -top-3 h-9 w-14 rotate-6 text-[9px]">{t("Ready")}</span>
      </div>

      <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink">{t(title)}</h3>
      {description && (
        <p className="mt-2 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border-2 border-ink bg-butter-soft px-3 py-1 font-mono text-xs font-semibold text-ink">
          {description}
        </p>
      )}

      {children && <div className="mt-4 w-full">{children}</div>}

      <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={primaryAction.onClick} className="kp-btn-primary">
          <Download size={16} aria-hidden="true" />
          <span>{t(primaryAction.label)}</span>
        </button>

        {secondaryAction && (
          <button type="button" onClick={secondaryAction.onClick} className="kp-btn-secondary">
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t(secondaryAction.label)}</span>
          </button>
        )}
      </div>
      <p className="mt-5 flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
        <ShieldCheck size={13} aria-hidden="true" /> {t("Created on your device · nothing was uploaded")}
      </p>
    </div>
  );
}
