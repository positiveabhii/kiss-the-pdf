"use client";

import { Sparkles } from "lucide-react";
import { PROVIDERS } from "./provider-meta";
import { isAiConfigured, openAiSettings, useAiSettings } from "./settings";
import { useT } from "@/i18n/client";

/** Big "Connect your AI key" call to action for pages such as the AI hub. */
export function ConnectAiButton() {
  const s = useAiSettings();
  const on = isAiConfigured(s);
  const t = useT();
  return (
    <button
      type="button"
      onClick={openAiSettings}
      className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-violet px-5 py-2.5 font-display text-[15px] font-bold text-white shadow-chunky transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
    >
      <Sparkles size={16} aria-hidden="true" />
      {on ? t("Connected to {provider}: change", { provider: PROVIDERS[s.provider].label }) : t("Connect your AI key")}
    </button>
  );
}
