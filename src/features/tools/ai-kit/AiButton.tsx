"use client";

import { Sparkles } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { PROVIDERS } from "./provider-meta";
import { isAiConfigured, openAiSettings, useAiSettings } from "./settings";

/**
 * Opens the site-wide AI settings. `tile` sits in the header and tool bar,
 * `rail` in the collapsed sidebar, `row` in the expanded sidebar. A green dot
 * shows that a provider is set up (it doesn't call the provider to check).
 */
export function AiButton({ variant = "tile", className }: { variant?: "tile" | "rail" | "row"; className?: string }) {
  const s = useAiSettings();
  const { t } = useI18n();
  const on = isAiConfigured(s);
  const status = on ? t("ai.connectedTo", { provider: PROVIDERS[s.provider].label }) : t("ai.notConnected");
  const dot = on && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" aria-hidden="true" />;

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={openAiSettings}
        title={status}
        className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-[12.5px] font-bold text-ink hover:bg-white", className)}
      >
        <span className="relative">
          <Sparkles size={14} aria-hidden="true" />
          {dot}
        </span>
        <span className="flex-1 truncate">{t("ai.settings")}</span>
        <span className={cn("font-mono text-[10px] font-bold uppercase tracking-wider", on ? "text-emerald-700" : "text-ink-muted")}>{on ? PROVIDERS[s.provider].label : t("ai.connect")}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openAiSettings}
      aria-label={`${t("ai.settings")}: ${status}`}
      title={status}
      className={cn(
        "relative kp-tile shrink-0 bg-white",
        variant === "rail" ? "mx-auto flex h-10 w-10" : "h-9 min-w-9 gap-1.5 px-2 sm:px-2.5 font-mono text-[12px] font-bold uppercase tracking-wider",
        className
      )}
    >
      <Sparkles size={variant === "rail" ? 17 : 15} aria-hidden="true" />
      {variant === "tile" && <span className="hidden sm:inline">{t("ai.button")}</span>}
      {dot}
    </button>
  );
}
