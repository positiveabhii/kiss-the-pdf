"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Field, Notice } from "@/features/tools/core/ui";
import { PasswordInput } from "@/features/tools/security/components/PasswordInput";
import { Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { estimate, humanTime, MAX_ANALYSED, type PatternKind } from "./strength";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const SCORES = [
  { label: msg("Very weak"), tone: "bg-coral", text: msg("Would be guessed almost immediately.") },
  { label: msg("Weak"), tone: "bg-coral-soft", text: msg("Guessable by an online attack.") },
  { label: msg("Fair"), tone: "bg-butter", text: msg("Holds off online guessing, not an offline attack on a fast hash.") },
  { label: msg("Strong"), tone: "bg-mint", text: msg("Resists most attacks if the site stores it properly.") },
  { label: msg("Very strong"), tone: "bg-teal", text: msg("Resists even large offline attacks.") },
];

const KIND: Record<PatternKind, { name: string; tone: string }> = {
  dictionary: { name: msg("Word"), tone: "bg-coral-soft" },
  sequence: { name: msg("Sequence"), tone: "bg-butter-soft" },
  repeat: { name: msg("Repeat"), tone: "bg-peach-soft" },
  keyboard: { name: msg("Keyboard"), tone: "bg-pink-soft" },
  date: { name: msg("Date"), tone: "bg-lilac-soft" },
  year: { name: msg("Year"), tone: "bg-lilac-soft" },
  bruteforce: { name: msg("Random"), tone: "bg-mint-soft" },
};

function sci(log10: number): string {
  if (log10 < 6) return num(Math.round(10 ** log10), 0);
  return `10^${num(log10, 1)}`;
}

export default function PasswordStrengthChecker() {
  const t = useT();
  const [pw, setPw] = useState("");
  const [visible, setVisible] = useState(false);
  const deferred = useDeferredValue(pw);
  const r = useMemo(() => estimate(deferred, t), [deferred, t]);
  const s = SCORES[r.score];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <Panel title={msg("Password")} bodyClassName="space-y-3 p-4">
          <Field label={msg("Type or paste a password")} htmlFor="psc-pw" hint={msg("Checked as you type, on this device only.")}>
            <PasswordInput id="psc-pw" value={pw} onChange={setPw} visible={visible} onVisibleChange={setVisible} placeholder={msg("Password to test")} autoFocus />
          </Field>
          {pw.length > MAX_ANALYSED && <p className="text-[11px] text-ink-muted">{t("Only the first {count} characters are analysed.", { count: MAX_ANALYSED })}</p>}
          <div className="space-y-2" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Strength")}</span>
              <span className={cn("rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink", pw ? s.tone : "bg-white")}>{pw ? t(s.label) : "—"}</span>
            </div>
            <div className="grid grid-cols-5 gap-1" aria-hidden="true">
              {SCORES.map((x, i) => (
                <span key={x.label} className={cn("h-2.5 rounded-full border-2 border-ink", pw && i <= r.score ? s.tone : "bg-cream")} />
              ))}
            </div>
            {pw && <p className="text-sm text-ink-soft">{t(s.text)}</p>}
          </div>
        </Panel>

        {pw && (
          <Panel title={msg("Patterns found")} bodyClassName="space-y-3 p-4">
            <p className="flex flex-wrap gap-y-1.5 font-mono text-[15px] leading-relaxed text-ink">
              {r.sequence.map((m, i) => (
                <span key={i} className={cn("rounded border border-ink/40 px-1 py-0.5", KIND[m.kind].tone)} title={m.label}>
                  {visible ? m.token : "•".repeat([...m.token].length)}
                </span>
              ))}
            </p>
            <ul className="kp-scroll max-h-[22vh] space-y-1.5 overflow-auto text-[12.5px] text-ink">
              {r.sequence.map((m, i) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span className={cn("shrink-0 rounded-full border-2 border-ink px-2 text-[10.5px] font-bold uppercase", KIND[m.kind].tone)}>{t(KIND[m.kind].name)}</span>
                  <span className="min-w-0 flex-1">
                    {visible && <span className="font-mono font-semibold">{m.token}</span>} {visible ? "· " : ""}
                    {m.kind === "bruteforce" ? ([...m.token].length === 1 ? t("1 character with no pattern") : t("{count} characters with no pattern", { count: [...m.token].length })) : m.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">{sci(Math.log10(Math.max(1, m.guesses)))}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        <Panel title={msg("Time to crack")} bodyClassName="p-0">
          <table className="w-full text-left text-[12.5px]">
            <caption className="sr-only">{t("Estimated time to guess this password in four attack scenarios")}</caption>
            <tbody>
              {r.crack.map((c) => (
                <tr key={c.scenario} className="border-b border-ink/10 last:border-0">
                  <th scope="row" className="px-3 py-2 font-semibold text-ink">
                    {t(c.scenario)}
                    <span className="block font-mono text-[10.5px] font-normal text-ink-muted">{t(c.rate)}</span>
                  </th>
                  <td className="px-3 py-2 text-right font-display text-[15px] font-extrabold text-ink">{pw ? humanTime(c.seconds, t) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t-2 border-ink bg-cream px-3 py-2 text-[11.5px] text-ink-soft">
            {rich(t("Estimated guesses: <b>guesses</b> ({bits} bits). A naive \"character pool\" count would say {pool} bits, which overrates passwords built from words and patterns.", { bits: pw ? num(r.bits, 0) : 0, pool: pw ? num(r.poolBits, 0) : 0 }), {
              b: () => <strong className="font-mono">{pw ? sci(r.log10) : "—"}</strong>,
            })}
          </p>
        </Panel>

        {pw && (r.warnings.length > 0 || r.suggestions.length > 0) && (
          <Panel title={msg("What to improve")} bodyClassName="space-y-2 p-4">
            {r.warnings.map((w) => (
              <Notice key={w} tone="warning">
                {w}
              </Notice>
            ))}
            <ul className="list-disc space-y-1 pl-4 text-[12.5px] text-ink">
              {r.suggestions.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </Panel>
        )}

        <Notice>
          {t("Your password is analysed in this page with JavaScript and is never sent, logged or saved. The estimate cannot know whether a password has already leaked in a data breach: a leaked password is weak no matter how it scores here.")}
        </Notice>
      </div>
    </div>
  );
}
