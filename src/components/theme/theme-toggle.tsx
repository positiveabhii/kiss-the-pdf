"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { getServerTheme, getTheme, setTheme, subscribeTheme, type ThemeChoice } from "@/lib/theme";

const OPTIONS: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: "light", label: msg("Light"), icon: Sun },
  { value: "dark", label: msg("Dark"), icon: Moon },
  { value: "system", label: msg("System"), icon: Monitor },
];

/**
 * Light / Dark / System switch. Every instance reads the same store, so the
 * toggles in the header and the sidebar stay in step.
 */
export function ThemeToggle({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
  const t = useT();

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + OPTIONS.length) % OPTIONS.length;
    setTheme(OPTIONS[next].value);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("Color theme")}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-[0.65rem] border-2 border-ink bg-white p-0.5 shadow-chunky-sm", vertical && "flex-col", className)}
    >
      {OPTIONS.map(({ value, label, icon: Icon }, index) => {
        const checked = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={t("{name} theme", { name: t(label) })}
            title={t("{name} theme", { name: t(label) })}
            tabIndex={checked ? 0 : -1}
            onClick={() => setTheme(value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
              checked ? "bg-ink text-white" : "text-ink-soft hover:bg-cream hover:text-ink"
            )}
          >
            <Icon size={15} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
