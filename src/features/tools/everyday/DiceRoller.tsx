"use client";

import { useMemo, useState } from "react";
import { Coins, Dices, RotateCcw } from "lucide-react";
import { Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { cryptoRng, diceStats, parseDice, rollDice, type RolledTerm } from "./random-core";
import { ActionButton } from "./shared";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const QUICK = ["d4", "d6", "d8", "d10", "d12", "d20", "d100", "2d6", "3d6", "4d6dl1", "2d20kh1", "2d20kl1"];
const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function Die({ value, sides, kept, rolling }: { value: number; sides: number; kept: boolean; rolling: boolean }) {
  return (
    <span className={cn("inline-flex h-14 w-14 items-center justify-center rounded-xl border-2 border-ink shadow-chunky-sm", kept ? "bg-white" : "bg-stone-soft opacity-50 line-through", rolling && "motion-safe:animate-bounce")} title={`d${sides}`}>
      {sides === 6 ? (
        <svg viewBox="0 0 100 100" className="h-11 w-11" aria-label={String(value)}>
          {PIPS[value].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill="var(--color-ink)" />
          ))}
        </svg>
      ) : (
        <span className="font-display text-xl font-extrabold text-ink">{value}</span>
      )}
    </span>
  );
}

type Coin = { side: "Heads" | "Tails" };

/** Dice roller with standard notation (3d6+2, 4d6dl1, 2d20kh1) and a fair coin flip. */
export default function DiceRoller({ mode: initialMode = "dice" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<"dice" | "coin">(initialMode === "coin" ? "coin" : "dice");
  const [expr, setExpr] = useState("2d6");
  const [result, setResult] = useState<{ total: number; terms: RolledTerm[] } | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [rolling, setRolling] = useState(false);
  const [coins, setCoins] = useState(1);
  const [flips, setFlips] = useState<Coin[]>([]);
  const [tally, setTally] = useState({ Heads: 0, Tails: 0 });

  const parsed = useMemo(() => {
    try {
      return { terms: parseDice(expr), error: null };
    } catch (e) {
      return { terms: null, error: e instanceof Error ? e.message : String(e) };
    }
  }, [expr]);
  const stats = useMemo(() => (parsed.terms ? diceStats(parsed.terms) : null), [parsed]);

  const roll = (e?: string) => {
    const x = e ?? expr;
    if (e) setExpr(e);
    let terms;
    try {
      terms = parseDice(x);
    } catch {
      return;
    }
    const r = rollDice(terms);
    setRolling(true);
    setTimeout(() => setRolling(false), 450);
    setResult(r);
    setHistory((h) => [`${x} → ${r.total}`, ...h].slice(0, 30));
  };

  const flip = () => {
    const f: Coin[] = Array.from({ length: coins }, () => ({ side: cryptoRng(2) ? msg("Heads") : msg("Tails") }));
    setRolling(true);
    setTimeout(() => setRolling(false), 600);
    setFlips(f);
    setTally((t) => ({ Heads: t.Heads + f.filter((c) => c.side === "Heads").length, Tails: t.Tails + f.filter((c) => c.side === "Tails").length }));
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Roll")}
          value={mode}
          onChange={setMode}
          options={[
            { value: "dice", label: msg("Dice") },
            { value: "coin", label: msg("Coin flip") },
          ]}
        />
        {mode === "dice" ? (
          <>
            <Field label={msg("Dice notation")} htmlFor="dr-expr" hint={msg("NdS + modifier. kh/kl keep highest/lowest, dl/dh drop lowest/highest. d% = d100.")}>
              <TextInput id="dr-expr" value={expr} onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === "Enter" && roll()} className="font-mono text-lg" spellCheck={false} />
            </Field>
            {parsed.error ? <Notice tone="warning">{t(parsed.error)}</Notice> : stats && <p className="font-mono text-xs text-ink-soft">{t("Range {min}–{max} · average {mean}", { min: stats.min, max: stats.max, mean: num(stats.mean, 2) })}</p>}
            <div className="flex flex-wrap gap-1.5">
              {QUICK.map((q) => (
                <Chip key={q} active={expr === q} onClick={() => roll(q)}>
                  <span className="font-mono">{q}</span>
                </Chip>
              ))}
            </div>
            <p className="text-[11px] text-ink-muted">{t("4d6dl1 rolls D&D ability scores; 2d20kh1 is advantage, 2d20kl1 disadvantage.")}</p>
          </>
        ) : (
          <Field label={msg("Number of coins")} htmlFor="dr-coins">
            <div className="flex flex-wrap gap-1.5" id="dr-coins">
              {[1, 2, 3, 5, 10].map((n) => (
                <Chip key={n} active={coins === n} onClick={() => setCoins(n)}>
                  {n}
                </Chip>
              ))}
            </div>
          </Field>
        )}
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-xl border-2 border-ink bg-cream p-5 shadow-chunky-sm">
          {mode === "dice" ? (
            <>
              {result ? (
                <>
                  <p className="font-display text-[clamp(3rem,10vw,5rem)] font-extrabold leading-none text-ink" aria-live="polite">
                    {result.total}
                  </p>
                  <div className="kp-scroll flex max-h-40 max-w-full flex-wrap justify-center gap-2 overflow-auto p-1">
                    {result.terms.map((t, ti) =>
                      t.label.includes("d") ? (
                        t.rolls.map((v, i) => <Die key={`${ti}-${i}`} value={v} sides={Number(/d(\d+)/.exec(t.label)?.[1] ?? 6)} kept={t.kept[i]} rolling={rolling} />)
                      ) : (
                        <span key={ti} className="self-center font-display text-xl font-extrabold text-ink-soft">
                          {t.sign < 0 ? "−" : "+"} {t.subtotal}
                        </span>
                      )
                    )}
                  </div>
                  <p className="font-mono text-xs text-ink-soft">
                    {result.terms.map((t, i) => `${i ? (t.sign < 0 ? " − " : " + ") : t.sign < 0 ? "−" : ""}${t.label}${t.rolls.length > 1 || t.label.includes("d") ? ` [${t.rolls.map((r, j) => (t.kept[j] ? r : `~${r}~`)).join(", ")}]` : ""}`).join("")}
                  </p>
                </>
              ) : (
                <Dices size={56} className="text-ink-muted" aria-hidden="true" />
              )}
              <ActionButton onClick={() => roll()} disabled={!!parsed.error} className="min-w-40">
                <Dices size={18} /> {t("Roll {dice}", { dice: expr })}
              </ActionButton>
            </>
          ) : (
            <>
              <div className="flex flex-wrap justify-center gap-3" aria-live="polite">
                {flips.length ? (
                  flips.map((c, i) => (
                    <span key={i} className={cn("flex h-20 w-20 items-center justify-center rounded-full border-4 border-ink font-display text-sm font-extrabold text-ink shadow-chunky-sm", c.side === "Heads" ? "bg-butter" : "bg-sand", rolling && "motion-safe:animate-spin")}>
                      {t(c.side)}
                    </span>
                  ))
                ) : (
                  <Coins size={56} className="text-ink-muted" aria-hidden="true" />
                )}
              </div>
              {flips.length === 1 && !rolling && <p className="font-display text-3xl font-extrabold text-ink">{t(flips[0].side)}!</p>}
              <ActionButton onClick={flip} className="min-w-40">
                <Coins size={18} /> {coins > 1 ? t("Flip {count} coins", { count: coins }) : t("Flip a coin")}
              </ActionButton>
              <p className="font-mono text-xs text-ink-soft">
                {t("Tally: {heads} heads · {tails} tails", { heads: tally.Heads, tails: tally.Tails })}
                {tally.Heads + tally.Tails > 0 && ` ${t("({percent}% heads)", { percent: num((tally.Heads / (tally.Heads + tally.Tails)) * 100, 1) })}`}
                <button type="button" onClick={() => setTally({ Heads: 0, Tails: 0 })} aria-label={t("Reset tally")} className="ml-2 align-middle text-ink-muted hover:text-ink">
                  <RotateCcw size={12} />
                </button>
              </p>
            </>
          )}
        </div>
        {mode === "dice" && history.length > 0 && (
          <Panel title={msg("History")} actions={<CopyButton text={history.join("\n")} />}>
            <p className="kp-scroll max-h-20 overflow-auto font-mono text-xs text-ink">{history.join("  ·  ")}</p>
          </Panel>
        )}
        <Notice>{t("Every die and coin uses your browser's cryptographic random generator, so each face is exactly equally likely.")}</Notice>
      </div>
    </div>
  );
}
