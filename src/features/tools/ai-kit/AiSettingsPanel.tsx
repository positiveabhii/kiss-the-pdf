"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, Eye, EyeOff, KeyRound, Loader2, RefreshCw, Search, ShieldCheck, Trash2 } from "lucide-react";

import { Checkbox, Field, TextInput } from "../core/ui";
import { CUSTOM_PRESETS, PROVIDER_IDS, PROVIDERS } from "./provider-meta";
import { providerConfig, retryModelList, useModelLists, type ModelState } from "./models-store";
import { forgetAllAiKeys, isAiConfigured, updateAiSettings, useAiSettings } from "./settings";
import { formatCost } from "./core";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

/** What is and isn't sent, in plain words. Shared by the panel and the AI hub page. */
export function AiTrustNotice({ compact = false }: { compact?: boolean }) {
  const t = useT();
  return (
    <div className="rounded-lg border-2 border-ink bg-mint-soft p-3 text-[12.5px] leading-relaxed text-ink">
      <p className="flex items-center gap-1.5 font-display text-[13px] font-extrabold">
        <ShieldCheck size={15} aria-hidden="true" /> {t("Free, no account, no KissThePDF server")}
      </p>
      <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-ink-soft">
        <li>{t("Your key and the content you choose go straight from this browser to the provider you pick. KissThePDF has no backend or database, and never sees or stores either.")}</li>
        <li>{t("Only what an AI action needs is sent: the text, data or file in that tool, plus your instruction. Nothing else on your device is read.")}</li>
        {!compact && <li>{t("The provider bills your key and its privacy policy applies to what you send. Set a spending limit, and revoke the key any time in your provider's dashboard.")}</li>}
      </ul>
    </div>
  );
}

function ModelPicker({ state }: { state: ModelState }) {
  const s = useAiSettings();
  const [q, setQ] = useState("");
  const t = useT();
  const chosen = s.models[s.provider];
  const needle = q.trim().toLowerCase();
  const list = useMemo(
    () => state.models.filter((m) => !needle || `${m.label} ${m.id}`.toLowerCase().includes(needle)).slice(0, 200),
    [state.models, needle]
  );
  const pick = (id: string) => updateAiSettings((cur) => ({ models: { ...cur.models, [cur.provider]: id } }));

  return (
    <div className="overflow-hidden rounded-md border-2 border-ink bg-white">
      {state.models.length > 8 && (
        <div className="flex items-center gap-2 border-b border-ink/20 px-2.5 py-1.5">
          <Search size={13} className="text-ink-muted" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("Search {count} models", { count: state.models.length })}
            aria-label={t("Search models")}
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-muted"
          />
        </div>
      )}
      <ul className="kp-scroll max-h-52 overflow-y-auto py-1" role="listbox" aria-label={t("Models, newest first")}>
        {list.map((m) => {
          const active = m.id === chosen;
          return (
            <li key={m.id}>
              <button
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => pick(m.id)}
                className={`flex w-full items-center justify-between gap-3 px-2.5 py-1.5 text-left hover:bg-cream ${active ? "bg-cream" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-ink">{m.label}</span>
                  {m.label !== m.id && <span className="block truncate font-mono text-[10px] text-ink-muted">{m.id}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {m.price && (
                    <span className="font-mono text-[10px] text-ink-muted" title={t("Price per million tokens in / out")}>
                      {m.price.input === 0 && m.price.output === 0 ? t("free") : `${formatCost(m.price.input * 1e6)}/${formatCost(m.price.output * 1e6)}`}
                    </span>
                  )}
                  {active && <Check size={14} className="text-emerald-600" aria-hidden="true" />}
                </span>
              </button>
            </li>
          );
        })}
        {list.length === 0 && <li className="px-2.5 py-2 text-xs text-ink-muted">{t("No matching models.")}</li>}
      </ul>
    </div>
  );
}

/**
 * The global AI settings: provider, key, model, storage. Rendered in the AI
 * settings dialog (opened from the header, sidebar, tool bar and every AI feature).
 */
export function AiSettingsPanel({ onDone }: { onDone?: () => void }) {
  const s = useAiSettings();
  const lists = useModelLists();
  const [showKey, setShowKey] = useState(false);
  const t = useT();
  const p = PROVIDERS[s.provider];
  const key = s.keys[s.provider];
  const state = lists[s.provider];
  const cfg = providerConfig(s);
  const ready = isAiConfigured(s) && (state?.status === "ok" || s.provider === "custom");

  return (
    <div className="space-y-4">
      <AiTrustNotice />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t("AI provider")}>
        {PROVIDER_IDS.map((id) => {
          const on = s.provider === id;
          const connected = Boolean(lists[id]?.status === "ok");
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => updateAiSettings({ provider: id })}
              className={`relative rounded-lg border-2 px-3 py-2 text-left transition-colors ${on ? "border-ink bg-ink text-white" : "border-ink/25 bg-white hover:border-ink"}`}
            >
              <span className={`block text-sm font-bold ${on ? "underline decoration-2 underline-offset-2" : ""}`}>{PROVIDERS[id].label}</span>
              <span className={`block truncate text-[11px] ${on ? "text-white/75" : "text-ink-muted"}`}>{t(PROVIDERS[id].company)}</span>
              {connected && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500" title={t("Key works")} aria-label={t("Connected")} />}
            </button>
          );
        })}
      </div>

      <div className="space-y-1 text-[12.5px] leading-relaxed">
        <p className="text-ink-soft">{t(p.blurb)} {t("Called directly from your browser.")}</p>
        {p.note && <p className="rounded-md bg-butter-soft px-2.5 py-1.5 text-ink">{t(p.note)}</p>}
        {p.privacyUrl && (
          <a href={p.privacyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-violet hover:underline">
            {t("{company} privacy policy", { company: t(p.company) })} <ExternalLink size={11} aria-hidden="true" />
          </a>
        )}
      </div>

      {s.provider === "custom" && (
        <Field label={t("Base URL")} htmlFor="ai-base-url" hint={t("OpenAI-compatible: the URL that /chat/completions and /models live under.")}>
          <TextInput
            id="ai-base-url"
            value={s.customBaseUrl}
            onChange={(e) => updateAiSettings({ customBaseUrl: e.target.value.trim() })}
            placeholder="https://api.groq.com/openai/v1"
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-xs"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {CUSTOM_PRESETS.map((preset) => {
              const isPresetSelected = s.customBaseUrl === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  aria-pressed={isPresetSelected}
                  onClick={() => updateAiSettings({ customBaseUrl: preset.url })}
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${isPresetSelected ? "border-ink bg-ink text-white underline decoration-2 underline-offset-2" : "border-ink/30 text-ink-soft hover:border-ink"}`}
                >
                  {t(preset.label)}
                </button>
              );
            })}
          </div>
        </Field>
      )}

      <Field
        label={p.keyOptional ? t("API key (optional)") : t("{company} API key", { company: p.company })}
        htmlFor="ai-key"
        hint={s.remember ? t("Remembered on this device until you forget it.") : t("Kept for this tab only and erased when you close it.")}
      >
        <div className="flex gap-2" data-clarity-mask="true">
          <TextInput
            id="ai-key"
            type={showKey ? "text" : "password"}
            value={key}
            onChange={(e) => updateAiSettings((cur) => ({ keys: { ...cur.keys, [cur.provider]: e.target.value.trim() } }))}
            placeholder={t(p.keyHint)}
            autoComplete="off"
            spellCheck={false}
            data-clarity-mask="true"
            className="font-mono"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="shrink-0 rounded-md border-2 border-ink px-2.5 text-ink-muted hover:text-ink"
            aria-label={showKey ? t("Hide key") : t("Show key")}
          >
            {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </Field>
      {p.keyUrl && (
        <p className="-mt-2 flex items-center gap-1.5 text-xs text-ink-muted">
          <KeyRound size={12} aria-hidden="true" />{" "}
          <span>
            {rich(t("No key yet? <a>Create one at {company}</a>, and give it a spending limit.", { company: p.company }), {
              a: (c) => (
                <a href={p.keyUrl!} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet hover:underline">
                  {c}
                </a>
              ),
            })}
          </span>
        </p>
      )}

      {cfg && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-ink">{t("Model")}</span>
            {state?.status === "error" && (
              <button type="button" onClick={() => retryModelList(s, s.provider)} className="flex items-center gap-1 text-[11px] font-semibold text-ink-muted hover:text-ink">
                <RefreshCw size={11} aria-hidden="true" /> {t("Retry")}
              </button>
            )}
          </div>
          {state?.status === "loading" && (
            <p className="flex items-center gap-2 text-xs text-ink-muted">
              <Loader2 size={13} className="animate-spin" aria-hidden="true" /> {t("Checking the key and loading models…")}
            </p>
          )}
          {state?.status === "error" && <p className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700">{state.error}</p>}
          {state?.status === "ok" && state.models.length > 0 && <ModelPicker state={state} />}
          <TextInput
            aria-label={t("Model id")}
            value={s.models[s.provider]}
            onChange={(e) => updateAiSettings((cur) => ({ models: { ...cur.models, [cur.provider]: e.target.value.trim() } }))}
            placeholder={s.provider === "custom" ? t("Model id, e.g. llama3.2 or llama-3.3-70b-versatile") : t("Or type any model id")}
            spellCheck={false}
            className="font-mono text-xs"
          />
          <p className="text-[11px] text-ink-muted">{t("Newest first. Larger models are better at hard tasks; smaller ones are cheaper and faster.")}</p>
        </div>
      )}

      <div className="space-y-2 border-t-2 border-ink/15 pt-3">
        <Checkbox id="ai-remember" checked={s.remember} onChange={(remember) => updateAiSettings({ remember })} label={t("Remember keys on this device")} />
        <p className="text-[11px] leading-relaxed text-ink-muted">
          {t("Off: keys stay in this tab's memory and session storage and are gone when you close it. On: they are saved in this browser's local storage until you forget them. Anyone using this browser profile could then use them.")}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={forgetAllAiKeys} className="flex items-center gap-1.5 rounded-md border-2 border-ink px-2.5 py-1 text-xs font-bold text-ink hover:bg-coral-soft">
            <Trash2 size={13} aria-hidden="true" /> {t("Forget all keys")}
          </button>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="rounded-full border-2 border-ink bg-violet px-4 py-1.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              {ready ? t("Done") : t("Close")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
