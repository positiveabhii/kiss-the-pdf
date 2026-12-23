"use client";

import { ArrowLeftRight, Check, X } from "lucide-react";
import { useState } from "react";
import { Panel, ResultHero } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { contrastRatio, parseColor, rgbToHex } from "./color";
import { nearestPassing, wcagChecks } from "./color-vision";
import { ColorField, GroupLabel, SmallButton, SplitTool } from "./design-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PRESETS: [string, string][] = [
  ["#1a1a1a", "#ffffff"],
  ["#767676", "#ffffff"],
  ["#ffffff", "#5b3df5"],
  ["#ffd45c", "#ffffff"],
  ["#0f2027", "#9bebc2"],
];

function verdict(ratio: number): { text: string; tone: string } {
  if (ratio >= 7)
    return { text: msg("Excellent: passes AAA for all text."), tone: "bg-mint" };
  if (ratio >= 4.5)
    return {
      text: msg("Good: passes AA for all text and AAA for large text."),
      tone: "bg-mint",
    };
  if (ratio >= 3)
    return {
      text: msg("Large text and UI only: fails AA for normal text."),
      tone: "bg-butter",
    };
  return {
    text: msg("Poor: fails every WCAG text and UI requirement."),
    tone: "bg-coral",
  };
}

export default function ContrastChecker({
  fg: fg0 = "#5b3df5",
  bg: bg0 = "#ffffff",
}: {
  fg?: string;
  bg?: string;
}) {
  const t = useT();
  const [fg, setFg] = useState(
    rgbToHex(parseColor(fg0) ?? { r: 91, g: 61, b: 245 }, false),
  );
  const [bg, setBg] = useState(
    rgbToHex(parseColor(bg0) ?? { r: 255, g: 255, b: 255 }, false),
  );
  const fgc = parseColor(fg)!;
  const bgc = parseColor(bg)!;
  const ratio = contrastRatio(fgc, bgc);
  const checks = wcagChecks(ratio);
  const v = verdict(ratio);

  const targets = [
    { label: msg("AA text (4.5:1)"), min: 4.5 },
    { label: msg("AAA text (7:1)"), min: 7 },
    { label: msg("Large text / UI (3:1)"), min: 3 },
  ];
  const suggestions = targets.map((t) => ({
    ...t,
    text: nearestPassing(fgc, bgc, t.min),
    background: nearestPassing(bgc, fgc, t.min),
  }));

  return (
    <SplitTool
      title={msg("Colours")}
      controls={
        <>
          <ColorField
            id="cc-fg"
            label={msg("Text colour (foreground)")}
            value={fg}
            onChange={setFg}
          />
          <ColorField
            id="cc-bg"
            label={msg("Background colour")}
            value={bg}
            onChange={setBg}
          />
          <SmallButton
            onClick={() => {
              setFg(bg);
              setBg(fg);
            }}
          >
            <ArrowLeftRight size={13} />{" "}{t("Swap colours")}
          </SmallButton>
          <div className="space-y-2">
            <GroupLabel>{t("Try a pair")}</GroupLabel>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(([f, b]) => (
                <button
                  key={f + b}
                  type="button"
                  onClick={() => {
                    setFg(f);
                    setBg(b);
                  }}
                  aria-label={t("Text {foreground} on {background}", { foreground: f, background: b })}
                  className="flex h-9 w-12 items-center justify-center rounded-lg border-2 border-ink font-display text-sm font-extrabold"
                  style={{ background: b, color: f }}
                >
                  Aa
                </button>
              ))}
            </div>
          </div>
          <Panel title={msg("Nearest passing colours")} bodyClassName="p-0">
            <p className="border-b-2 border-ink/10 px-3 py-2 text-[11px] text-ink-muted">
              {t("Only lightness changes (in OKLCH), so the hue stays yours. Click to apply.")}
            </p>
            <ul className="divide-y-2 divide-ink/10">
              {suggestions.map((s) => (
                <li key={s.label} className="space-y-1.5 px-3 py-2">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                    {t(s.label)}
                  </p>
                  {ratio >= s.min ? (
                    <p className="text-xs font-semibold text-ink">
                      {t("Already passes.")}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          [msg("Text"), s.text, (h: string) => setFg(h)],
                          [msg("Background"), s.background, (h: string) => setBg(h)],
                        ] as const
                      ).map(([label, c, apply]) => {
                        if (!c)
                          return (
                            <span
                              key={label}
                              className="text-xs text-ink-muted"
                            >
                              {t("{label}: no colour with this hue reaches it", { label: t(label) })}
                            </span>
                          );
                        const h = rgbToHex(c, false);
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => apply(h)}
                            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs font-bold hover:bg-butter-soft"
                          >
                            <span
                              className="h-4 w-4 rounded border-2 border-ink"
                              style={{ background: h }}
                              aria-hidden="true"
                            />
                            {t(label)} {h.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </>
      }
    >
      <ResultHero
        label={msg("Contrast ratio")}
        value={`${num(Math.floor(ratio * 100) / 100, 2)}:1`}
        sub={t(v.text)}
        tone={v.tone}
      />

      <ul className="grid gap-2 sm:grid-cols-2">
        {checks.map((c) => (
          <li
            key={c.id}
            className={cn(
              "flex items-start gap-2 rounded-lg border-2 border-ink px-3 py-2",
              c.pass ? "bg-mint-soft" : "bg-coral-soft",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink",
                c.pass ? "bg-mint" : "bg-coral",
              )}
            >
              {c.pass ? (
                <Check size={12} strokeWidth={3} />
              ) : (
                <X size={12} strokeWidth={3} />
              )}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink">
                {t(c.label)}: {c.pass ? t("Pass") : t("Fail")}
              </span>
              <span className="block text-[11px] text-ink-muted">
                {t(c.detail)}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <Panel title={msg("Preview")} bodyClassName="p-0">
        <div className="space-y-3 p-4" style={{ background: bg, color: fg }}>
          <p className="font-display text-[24px] font-bold leading-tight">
            {t("Large text: 24px, the WCAG threshold")}
          </p>
          <p className="text-[16px] leading-relaxed">
            {t("Normal text at 16px. Body copy needs at least 4.5:1 to pass AA, so people with low vision or a dim screen can still read it comfortably.")}
          </p>
          <p className="text-[13px]">
            {t("Small print at 13px is harder still: aim for 7:1.")}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="rounded-lg border-2 px-3 py-1.5 text-sm font-bold"
              style={{ borderColor: fg }}
            >
              {t("Outlined button")}
            </span>
            <span
              className="rounded-lg px-3 py-1.5 text-sm font-bold"
              style={{ background: fg, color: bg }}
            >
              {t("Filled button")}
            </span>
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke={fg}
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 3 3 5-6" />
            </svg>
          </div>
        </div>
      </Panel>
    </SplitTool>
  );
}
