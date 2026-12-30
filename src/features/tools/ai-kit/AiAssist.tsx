"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Copy, Loader2, RefreshCw, Settings2, Sparkles, Square, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";
import { Markdown } from "./Markdown";
import { providerConfig, useModelLists } from "./models-store";
import { PROVIDERS } from "./provider-meta";
import { AiError } from "./providers";
import { isAiConfigured, openAiSettings, useAiSettings } from "./settings";
import {
  AiInputError,
  buildRequest,
  estimateTokens,
  formatCost,
  formatTokens,
  modelPrice,
  providerLine,
  runAiAction,
  type AnyAiAction,
} from "./core";

type Phase =
  | { kind: "idle" }
  | { kind: "running"; text: string }
  | { kind: "done"; text: string; value: unknown; usage?: { input?: number; output?: number }; notices: string[]; applied: boolean }
  | { kind: "error"; message: string; errorKind: AiError["kind"]; suggestedModel?: string };

/** Readable fallback for a structured result with no `render`. */
function DefaultResult({ value }: { value: unknown }) {
  if (typeof value === "string") return <Markdown text={value} />;
  return <pre className="kp-scroll max-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-cream p-2.5 font-mono text-[12px] text-ink">{JSON.stringify(value, null, 2)}</pre>;
}

function ErrorFix({ phase, onRetry }: { phase: Extract<Phase, { kind: "error" }>; onRetry: () => void }) {
  const settingsKinds: AiError["kind"][] = ["no-key", "auth", "model"];
  const t = useT();
  return (
    <div className="space-y-2 rounded-lg border-2 border-ink bg-coral-soft p-3 text-xs text-ink" role="alert">
      <p className="leading-relaxed">{t(phase.message)}</p>
      <div className="flex flex-wrap gap-2">
        {settingsKinds.includes(phase.errorKind) && (
          <button type="button" onClick={openAiSettings} className="flex items-center gap-1.5 rounded-md border-2 border-ink bg-white px-2.5 py-1 font-bold hover:bg-cream">
            <Settings2 size={12} aria-hidden="true" /> {t("Open AI settings")}
          </button>
        )}
        {phase.errorKind !== "input" && phase.errorKind !== "no-key" && (
          <button type="button" onClick={onRetry} className="flex items-center gap-1.5 rounded-md border-2 border-ink bg-white px-2.5 py-1 font-bold hover:bg-cream">
            <RefreshCw size={12} aria-hidden="true" /> {t("Try again")}
          </button>
        )}
      </div>
    </div>
  );
}

function Drawer({ actions, title, onClose, initialAction }: { actions: readonly AnyAiAction[]; title: string; onClose: () => void; initialAction?: string }) {
  const s = useAiSettings();
  const t = useT();
  const lists = useModelLists();
  const cfg = providerConfig(s);
  const configured = isAiConfigured(s) && cfg !== null;
  const model = s.models[s.provider];
  const modelList = lists[s.provider];
  const modelLabel = modelList?.models.find((m) => m.id === model)?.label ?? model;

  const [activeId, setActiveId] = useState(initialAction && actions.some((a) => a.id === initialAction) ? initialAction : actions[0].id);
  const action = actions.find((a) => a.id === activeId) ?? actions[0];
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const input = inputs[action.id] ?? "";
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const outRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("[aria-labelledby='ai-settings-title']") && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    if (phase.kind === "running" && outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight;
  }, [phase]);

  // What would be sent right now, for the token hint. Never throws.
  let preview: { tokens: number; problem?: string } = { tokens: 0 };
  try {
    if (action.input?.required && !input.trim()) preview = { tokens: 0, problem: t("Fill in “{field}” first.", { field: t(action.input.label) }) };
    else {
      const text = action.prompt(input.trim());
      preview = { tokens: estimateTokens(text) + 250 };
    }
  } catch (e) {
    preview = { tokens: 0, problem: e instanceof AiInputError ? e.message : undefined };
  }
  const price = modelPrice(s.provider, model, modelList?.models);

  async function run() {
    if (!cfg || phase.kind === "running") return;
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: "running", text: "" });
    try {
      // Validate the input before anything is sent (AiInputError → shown, nothing sent).
      await buildRequest(action, input);
      const result = await runAiAction(action, input, {
        ...cfg,
        model,
        maxOutput: modelList?.models.find((m) => m.id === model)?.maxOutput,
        signal: controller.signal,
        onText: (d) => setPhase((p) => (p.kind === "running" ? { kind: "running", text: p.text + d } : p)),
      });
      if (result.aborted) {
        setPhase({ kind: "idle" });
        return;
      }
      setPhase({ kind: "done", text: result.text, value: result.value, usage: result.usage, notices: result.notices, applied: false });
    } catch (e) {
      if (controller.signal.aborted) return setPhase({ kind: "idle" });
      if (e instanceof AiInputError) return setPhase({ kind: "error", message: e.message, errorKind: "input" });
      const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : t("Something went wrong."));
      setPhase({ kind: "error", message: err.message, errorKind: err.kind, suggestedModel: err.suggestedModel });
    } finally {
      abortRef.current = null;
    }
  }

  function apply() {
    if (phase.kind !== "done" || !action.apply) return;
    action.apply(phase.value);
    setPhase({ ...phase, applied: true });
  }

  const applyLabel =
    phase.kind === "done" && action.apply
      ? typeof action.applyLabel === "function"
        ? action.applyLabel(phase.value)
        : action.applyLabel ? t(action.applyLabel) : t("Apply")
      : "";
  const usage = phase.kind === "done" ? phase.usage : undefined;
  const usageCost = usage && price ? (usage.input ?? 0) * price.input + (usage.output ?? 0) * price.output : undefined;

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={t(title)}
      tabIndex={-1}
      className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-2xl border-2 border-ink bg-white shadow-chunky-lg outline-none sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-3 sm:h-[calc(100dvh-24px)] sm:max-h-none sm:w-[420px] sm:rounded-2xl"
    >
      <header className="flex items-center gap-2 border-b-2 border-ink bg-violet px-3 py-2.5 text-white sm:rounded-t-[14px]">
        <Sparkles size={16} aria-hidden="true" />
        <h2 className="flex-1 truncate font-display text-[15px] font-extrabold tracking-tight">{t(title)}</h2>
        <button
          type="button"
          onClick={openAiSettings}
          className="flex max-w-[190px] items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[11px] font-semibold hover:bg-white/25"
          title={t("Change provider or model")}
        >
          <span className="truncate">{configured ? `${PROVIDERS[s.provider].label} · ${modelLabel}` : t("Connect AI")}</span>
          <ChevronDown size={12} className="shrink-0" aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} className="rounded-md p-1 hover:bg-white/15" aria-label={t("Close AI assist")}>
          <X size={17} />
        </button>
      </header>

      <div className="kp-scroll min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {!configured && (
          <div className="space-y-2 rounded-lg border-2 border-ink bg-butter-soft p-3 text-xs leading-relaxed text-ink">
            <p>
              {rich(
                t("<b>Connect your own AI key to use this.</b> It's free on our side: you use a key from Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint, and requests go straight from your browser to that provider. The tool works fine without AI."),
                { b: (c) => <strong className="font-display font-extrabold">{c}</strong> },
              )}
            </p>
            <button
              type="button"
              onClick={openAiSettings}
              className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-violet px-3 py-1 font-display text-[13px] font-bold text-white shadow-chunky-sm"
            >
              <Settings2 size={13} aria-hidden="true" /> {t("Open AI settings")}
            </button>
          </div>
        )}

        {actions.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t("AI actions")}>
            {actions.map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={a.id === action.id}
                disabled={phase.kind === "running"}
                onClick={() => {
                  setActiveId(a.id);
                  setPhase({ kind: "idle" });
                }}
                className={cn(
                  "rounded-full border-2 px-2.5 py-1 text-xs font-bold transition-colors disabled:opacity-50",
                  a.id === action.id ? "border-ink bg-ink text-white underline decoration-2 underline-offset-2" : "border-ink/25 text-ink hover:border-ink"
                )}
              >
                {t(a.label)}
              </button>
            ))}
          </div>
        )}
        {action.description && <p className="text-[12.5px] leading-relaxed text-ink-soft">{t(action.description)}</p>}

        {action.input && (
          <div className="space-y-1.5">
            <label htmlFor={`ai-in-${action.id}`} className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
              {t(action.input.label)}
              {!action.input.required && <span className="ml-1 font-normal normal-case tracking-normal text-ink-muted">{t("(optional)")}</span>}
            </label>
            <textarea
              id={`ai-in-${action.id}`}
              value={input}
              onChange={(e) => setInputs((m) => ({ ...m, [action.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void run();
                }
              }}
              rows={3}
              placeholder={action.input.placeholder && t(action.input.placeholder)}
              data-clarity-mask="true"
              className="w-full resize-y rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
            {action.input.examples && action.input.examples.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {action.input.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setInputs((m) => ({ ...m, [action.id]: ex }))}
                    className="max-w-full truncate rounded-full bg-cream px-2.5 py-0.5 text-[11px] text-ink-soft hover:bg-paper hover:text-ink"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          {phase.kind === "running" ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink bg-white px-3 py-2 font-display text-sm font-bold text-ink shadow-chunky-sm"
            >
              <Square size={12} fill="currentColor" aria-hidden="true" /> {t("Stop")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void run()}
              disabled={!configured || Boolean(preview.problem)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-3 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
            >
              <Sparkles size={14} aria-hidden="true" /> {phase.kind === "done" ? t("Run again") : t(action.label)}
            </button>
          )}
        </div>
        <p className="text-[11px] text-ink-muted">
          {preview.problem ? (
            <span className="text-ink-soft">{t(preview.problem)}</span>
          ) : configured && cfg ? (
            <>
              {price
                ? t("About {tokens} tokens sent to {provider}, roughly {cost} plus the reply. Billed to your key.", {
                    tokens: formatTokens(preview.tokens),
                    provider: t(providerLine(cfg)),
                    cost: formatCost(preview.tokens * price.input),
                  })
                : t("About {tokens} tokens sent to {provider}. Billed to your key.", { tokens: formatTokens(preview.tokens), provider: t(providerLine(cfg)) })}
            </>
          ) : (
            <>{t("About {tokens} tokens would be sent.", { tokens: formatTokens(preview.tokens) })}</>
          )}
        </p>

        {phase.kind === "running" && (
          <div ref={outRef} className="kp-scroll max-h-[45dvh] overflow-y-auto rounded-lg border-2 border-ink/20 p-3" aria-live="polite">
            {action.output ? (
              <p className="flex items-center gap-2 text-sm text-ink-muted">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                {phase.text ? t("Receiving the answer… {tokens} tokens", { tokens: formatTokens(estimateTokens(phase.text)) }) : t("Waiting for the model…")}
              </p>
            ) : phase.text ? (
              <Markdown text={phase.text} />
            ) : (
              <p className="flex items-center gap-2 text-sm text-ink-muted">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" /> {t("Waiting for the model…")}
              </p>
            )}
          </div>
        )}

        {phase.kind === "error" && <ErrorFix phase={phase} onRetry={() => void run()} />}

        {phase.kind === "done" && (
          <div className="space-y-2.5">
            <div className="kp-scroll max-h-[50dvh] overflow-y-auto rounded-lg border-2 border-ink p-3" data-clarity-mask="true">
              {action.render ? action.render(phase.value) : <DefaultResult value={phase.value} />}
            </div>
            {phase.notices.map((n) => (
              <p key={n} className="text-xs text-amber-700">
                {t(n)}
              </p>
            ))}
            <div className="flex flex-wrap gap-2">
              {action.apply && (
                <button
                  type="button"
                  onClick={apply}
                  disabled={phase.applied}
                  className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1.5 font-display text-[13px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px disabled:opacity-70"
                >
                  <Check size={13} aria-hidden="true" /> {phase.applied ? t("Applied") : applyLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(typeof phase.value === "string" ? phase.value : phase.text)}
                className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-cream"
              >
                <Copy size={12} aria-hidden="true" /> {t("Copy")}
              </button>
              <button type="button" onClick={() => setPhase({ kind: "idle" })} className="rounded-full px-2 py-1.5 text-xs font-bold text-ink-muted hover:text-ink">
                {t("Discard")}
              </button>
            </div>
            {usage && (usage.input || usage.output) ? (
              <p className="font-mono text-[10.5px] text-ink-muted">
                {t("Used {input} in · {output} out", { input: formatTokens(usage.input ?? 0), output: formatTokens(usage.output ?? 0) })}
                {usageCost !== undefined ? ` · ${t("about {cost}", { cost: formatCost(usageCost) })}` : ""}
              </p>
            ) : null}
          </div>
        )}
      </div>

      <footer className="border-t-2 border-ink/15 px-3 py-2 text-[10.5px] leading-snug text-ink-muted">
        {t("Sent from your browser only to {provider}, never to KissThePDF. AI can be wrong: check the result before you use it.", {
          provider: cfg ? t(providerLine(cfg)) : t("the provider you connect"),
        })}
      </footer>
    </div>
  );
}

/**
 * The AI assist button for a tool. Clicking it opens a side panel with the
 * tool's AI actions; results stream in and can be applied back into the tool.
 * Entirely optional: the tool works the same without a key.
 *
 * ```tsx
 * <AiAssist actions={[writeRegex, explainRegex]} />
 * ```
 */
export function AiAssist({
  actions,
  title = "AI assist",
  label = "AI",
  className,
  initialAction,
  children,
}: {
  actions: readonly AnyAiAction[];
  /** Panel heading. */
  title?: string;
  /** Button text (keep it short: "AI", "Write with AI"). */
  label?: string;
  className?: string;
  /** Action to show first. */
  initialAction?: string;
  /** Replaces the default button content. */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const t = useT();
  if (!actions.length) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={`${t(title)}: ${actions.map((a) => t(a.label)).join(", ")}`}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-lilac-soft px-3 py-1.5 font-display text-[13px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px hover:bg-lilac",
          open && "bg-lilac",
          className
        )}
      >
        {children ?? (
          <>
            <Sparkles size={14} aria-hidden="true" /> {t(label)}
          </>
        )}
      </button>
      {open && typeof document !== "undefined" && createPortal(<Drawer actions={actions} title={title} onClose={() => setOpen(false)} initialAction={initialAction} />, document.body)}
    </>
  );
}
