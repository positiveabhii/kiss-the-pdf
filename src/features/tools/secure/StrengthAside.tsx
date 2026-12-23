"use client";

import { Notice } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { strengthLabel } from "./random";
import { useT } from "@/i18n/client";

/** Entropy meter shared by the random generators (same look as the password generator). */
export function StrengthAside({ bits, detail, children }: { bits: number; detail?: React.ReactNode; children?: React.ReactNode }) {
  const strength = strengthLabel(bits);
  const t = useT();
  return (
    <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Strength")}</span>
        <span className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink ${strength.tone}`}>{t(strength.label)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-cream" role="meter" aria-valuemin={0} aria-valuemax={128} aria-valuenow={Math.round(bits)} aria-label={t("Entropy in bits")}>
        <div className={`h-full ${strength.tone}`} style={{ width: `${Math.min(100, (bits / 128) * 100)}%` }} />
      </div>
      <p className="text-xs text-ink-soft">
        {t("{bits} bits of entropy each. A fast offline attack would need {time} to guess one.", { bits: num(bits, 1), time: t(strength.crack) })}
        {detail ? <> {detail}</> : null}
      </p>
      {children}
      <Notice>{t("Generated with your browser's secure random generator (Web Crypto). Nothing is sent or saved.")}</Notice>
    </div>
  );
}
