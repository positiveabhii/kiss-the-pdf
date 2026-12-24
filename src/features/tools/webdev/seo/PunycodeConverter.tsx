"use client";

import { useMemo, useState } from "react";
import { Notice, SecondaryButton, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { domainToASCII, domainToUnicode } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function PunycodeConverter({ mode: initialMode = "auto" }: { mode?: "auto" | "encode" | "decode" }) {
  const t = useT();
  const [mode, setMode] = useState<"auto" | "encode" | "decode">(initialMode);
  const [input, setInput] = useState("münchen-pdf.example");

  const result = useMemo(() => {
    const clean = input.trim();
    if (!clean) return { error: msg("Type a domain name or xn-- label.") };
    try {
      const effectiveMode = mode === "auto" ? (clean.toLowerCase().includes("xn--") ? "decode" : "encode") : mode;
      const ascii = domainToASCII(clean);
      const unicode = effectiveMode === "decode" ? domainToUnicode(clean) : domainToUnicode(ascii);
      return {
        effectiveMode,
        output: effectiveMode === "encode" ? ascii : unicode,
        ascii,
        unicode,
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : msg("Could not convert input.") };
    }
  }, [input, mode]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Direction")}
          value={mode}
          onChange={setMode}
          options={[
            { value: "auto", label: msg("Auto-detect") },
            { value: "encode", label: msg("Unicode → Punycode (xn--)") },
            { value: "decode", label: msg("Punycode → Unicode") },
          ]}
        />
        <div className="flex gap-2">
          <SecondaryButton onClick={() => setInput("bücher.example")}>bücher.example</SecondaryButton>
          <SecondaryButton onClick={() => setInput("xn--mnchen-3ya.de")}>xn--mnchen-3ya.de</SecondaryButton>
          <SecondaryButton onClick={() => setInput("пример.рф")}>пример.рф</SecondaryButton>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={msg("Domain or label")}>
          <TextInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("e.g. münchen.de or xn--bcher-kva.example")}
            className="font-mono"
            spellCheck={false}
          />
          <p className="mt-2 text-xs text-ink-muted">{t("Implements RFC 3492 IDNA/Punycode label-by-label so dots and ASCII labels stay intact.")}</p>
        </Panel>

        <Panel title={msg("Converted result")}>
          {"error" in result ? (
            <Notice tone="warning">{t(result.error ?? "")}</Notice>
          ) : (
            <div className="space-y-3">
              <ResultHero
                label={result.effectiveMode === "encode" ? msg("Punycode (DNS ASCII)") : msg("Unicode (IDN)")}
                value={result.output}
              />
              <div className="flex justify-end">
                <CopyButton text={result.output} label={msg("Copy result")} />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border-2 border-ink/15 bg-cream p-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">{t("ASCII / DNS form")}</div>
                  <div className="mt-1 break-all font-mono text-sm font-bold text-ink">{result.ascii}</div>
                </div>
                <div className="rounded-lg border-2 border-ink/15 bg-cream p-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">{t("Unicode display form")}</div>
                  <div className="mt-1 break-all font-mono text-sm font-bold text-ink">{result.unicode}</div>
                </div>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
