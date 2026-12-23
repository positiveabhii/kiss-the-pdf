"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, KeyRound, Loader2, Search } from "lucide-react";

import { PROVIDERS, type ProviderId } from "./providers";
import type { ModelState } from "./models-store";
import { updateAiSettings, useAiSettings } from "./settings";
import { useT } from "@/i18n/client";

/**
 * Header dropdown to switch provider and model mid-conversation. Lists every
 * provider that has a key, with its models; others link to the key setup.
 */
export function ModelSwitcher({
  lists,
  onManageKeys,
  disabled,
}: {
  lists: Record<ProviderId, ModelState | null>;
  onManageKeys: () => void;
  disabled?: boolean;
}) {
  const s = useAiSettings();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = lists[s.provider]?.models.find((m) => m.id === s.models[s.provider]);
  const label = current?.label ?? (s.models[s.provider] || t("Choose a model"));
  const providers = Object.keys(PROVIDERS) as ProviderId[];
  const needle = q.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      providers.map((p) => ({
        p,
        state: lists[p],
        models: (lists[p]?.models ?? []).filter((m) => !needle || `${m.label} ${m.id}`.toLowerCase().includes(needle)),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- providers is a constant list
    [lists, needle]
  );

  const pick = (p: ProviderId, id: string) => {
    updateAiSettings((cur) => ({ provider: p, models: { ...cur.models, [p]: id } }));
    setOpen(false);
    setQ("");
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex max-w-[260px] items-center gap-2 rounded-md border-2 border-ink bg-white px-2.5 py-1.5 text-xs hover:bg-cream disabled:opacity-50"
      >
        <span className="font-semibold text-ink">{PROVIDERS[s.provider].label}</span>
        <span className="truncate text-ink-muted">{label}</span>
        <ChevronDown size={13} className="shrink-0 text-ink-muted" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-1.5 w-80 overflow-hidden rounded-lg border-2 border-ink bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-ink/20 px-3 py-2">
            <Search size={14} className="text-ink-muted" />
            <input
              ref={search}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("Search models")}
              className="w-full text-sm outline-none placeholder:text-ink-muted"
            />
          </div>
          <div className="max-h-80 overflow-y-auto py-1" role="listbox">
            {filtered.map(({ p, state, models }) => (
              <div key={p} className="py-1">
                <p className="px-3 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {PROVIDERS[p].label} · {PROVIDERS[p].company}
                </p>
                {!state ? (
                  <button
                    type="button"
                    onClick={() => {
                      updateAiSettings({ provider: p });
                      setOpen(false);
                      onManageKeys();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-violet hover:bg-cream"
                  >
                    <KeyRound size={13} /> {t("Add a {provider} key to use its models", { provider: PROVIDERS[p].label })}
                  </button>
                ) : state.status === "loading" ? (
                  <p className="flex items-center gap-2 px-3 py-1.5 text-xs text-ink-muted">
                    <Loader2 size={13} className="animate-spin" /> {t("Loading models…")}
                  </p>
                ) : state.status === "error" ? (
                  <p className="px-3 py-1.5 text-xs text-red-600">{state.error}</p>
                ) : models.length === 0 ? (
                  <p className="px-3 py-1.5 text-xs text-ink-muted">{t("No matching models")}</p>
                ) : (
                  models.map((m) => {
                    const active = s.provider === p && s.models[p] === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => pick(p, m.id)}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left hover:bg-cream ${active ? "bg-cream" : ""}`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-ink">{m.label}</span>
                          {m.label !== m.id && <span className="block truncate font-mono text-[10px] text-ink-muted">{m.id}</span>}
                        </span>
                        {active && <Check size={14} className="shrink-0 text-emerald-600" />}
                      </button>
                    );
                  })
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onManageKeys();
            }}
            className="flex w-full items-center gap-2 border-t border-ink/20 px-3 py-2 text-xs font-medium text-ink-soft hover:bg-cream"
          >
            <KeyRound size={13} /> {t("Manage API keys")}
          </button>
        </div>
      )}
    </div>
  );
}
