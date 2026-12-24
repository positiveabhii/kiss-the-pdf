"use client";

import { useMemo, useRef, useState } from "react";
import { Delete, History, Trash2 } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { evaluate, formatResult, type AngleMode } from "./expr";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./user-error";

type Key = { label: string; insert?: string; action?: "eval" | "clear" | "back" | "neg" | "inv" | "ans"; tone?: "num" | "op" | "fn" | "eq" | "clear"; span?: 2; aria?: string; inv?: { label: string; insert: string } };

const KEYS: Key[] = [
  { label: msg("Inv"), action: "inv", tone: "fn", aria: msg("Inverse functions") },
  { label: msg("sin"), insert: "sin(", tone: "fn", inv: { label: msg("sin⁻¹"), insert: "asin(" } },
  { label: msg("cos"), insert: "cos(", tone: "fn", inv: { label: msg("cos⁻¹"), insert: "acos(" } },
  { label: msg("tan"), insert: "tan(", tone: "fn", inv: { label: msg("tan⁻¹"), insert: "atan(" } },
  { label: "(", insert: "(", tone: "fn" },
  { label: ")", insert: ")", tone: "fn" },

  { label: msg("ln"), insert: "ln(", tone: "fn", inv: { label: "eˣ", insert: "e^" } },
  { label: msg("log"), insert: "log(", tone: "fn", inv: { label: "10ˣ", insert: "10^" } },
  { label: "√", insert: "√(", tone: "fn", aria: msg("Square root"), inv: { label: "x²", insert: "^2" } },
  { label: "xʸ", insert: "^", tone: "fn", aria: msg("Power"), inv: { label: "ʸ√x", insert: "^(1/" } },
  { label: "n!", insert: "!", tone: "fn", aria: msg("Factorial") },
  { label: "⌫", action: "back", tone: "clear", aria: msg("Backspace") },

  { label: "π", insert: "π", tone: "fn", aria: msg("Pi") },
  { label: "7", insert: "7", tone: "num" },
  { label: "8", insert: "8", tone: "num" },
  { label: "9", insert: "9", tone: "num" },
  { label: "÷", insert: "÷", tone: "op", aria: msg("Divide") },
  { label: msg("AC"), action: "clear", tone: "clear", aria: msg("All clear") },

  { label: "e", insert: "e", tone: "fn", aria: msg("Euler's number") },
  { label: "4", insert: "4", tone: "num" },
  { label: "5", insert: "5", tone: "num" },
  { label: "6", insert: "6", tone: "num" },
  { label: "×", insert: "×", tone: "op", aria: msg("Multiply") },
  { label: "%", insert: "%", tone: "fn", aria: msg("Percent") },

  { label: "1/x", insert: "1/(", tone: "fn", aria: msg("Reciprocal") },
  { label: "1", insert: "1", tone: "num" },
  { label: "2", insert: "2", tone: "num" },
  { label: "3", insert: "3", tone: "num" },
  { label: "−", insert: "-", tone: "op", aria: msg("Minus") },
  { label: msg("mod"), insert: " mod ", tone: "fn", aria: msg("Modulo") },

  { label: msg("Ans"), action: "ans", tone: "fn", aria: msg("Previous answer") },
  { label: "±", action: "neg", tone: "num", aria: msg("Change sign") },
  { label: "0", insert: "0", tone: "num" },
  { label: ".", insert: ".", tone: "num", aria: msg("Decimal point") },
  { label: "+", insert: "+", tone: "op", aria: msg("Plus") },
  { label: "=", action: "eval", tone: "eq", aria: msg("Equals") },
];

const TONE: Record<NonNullable<Key["tone"]>, string> = {
  num: "bg-white",
  op: "bg-butter",
  fn: "bg-cream",
  eq: "bg-violet text-white",
  clear: "bg-coral-soft",
};

type Entry = { expr: string; result: string };
const HISTORY_KEY = "kp-sci-history";

export default function ScientificCalculator() {
  const t = useT();
  const [expr, setExpr] = useState("");
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [inv, setInv] = useState(false);
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  // Tools mount only in the browser (see ToolRenderer), so storage can be read on first render.
  const [history, setHistory] = useState<Entry[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
      return Array.isArray(saved) ? saved.slice(0, 50) : [];
    } catch {
      return [];
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const saveHistory = (h: Entry[]) => {
    setHistory(h);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
    } catch {
      /* ignore */
    }
  };

  const preview = useMemo(() => {
    if (!expr.trim()) return null;
    try {
      return formatResult(evaluate(expr, { angle, ans, memory }));
    } catch {
      return null;
    }
  }, [expr, angle, ans, memory]);

  const focusAt = (pos: number) =>
    requestAnimationFrame(() => {
      const el = input.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(pos, pos);
    });

  const insert = (text: string) => {
    setError(null);
    const el = input.current;
    // After "=", typing a number starts fresh; an operator continues from the answer.
    let base = expr;
    let start = el?.selectionStart ?? expr.length;
    let end = el?.selectionEnd ?? expr.length;
    if (justEvaluated) {
      if (/^[0-9.(πe√a-z]/i.test(text) && !/^ mod /.test(text)) base = "";
      start = end = base.length;
      setJustEvaluated(false);
    }
    const next = base.slice(0, start) + text + base.slice(end);
    setExpr(next);
    focusAt(start + text.length);
  };

  const run = () => {
    if (!expr.trim()) return;
    try {
      const v = evaluate(expr, { angle, ans, memory });
      const text = formatResult(v);
      if (!Number.isFinite(v)) throw new Error(msg("The result is too large to show."));
      saveHistory([{ expr, result: text }, ...history].slice(0, 50));
      setAns(v);
      setExpr(text);
      setError(null);
      setJustEvaluated(true);
      focusAt(text.length);
    } catch (e) {
      setError(errorText(e, t));
    }
  };

  const press = (k: Key) => {
    const insertText = inv && k.inv ? k.inv.insert : k.insert;
    if (insertText !== undefined) {
      insert(insertText);
      if (inv && k.inv) setInv(false);
      return;
    }
    switch (k.action) {
      case "eval":
        return run();
      case "clear":
        setExpr("");
        setError(null);
        setJustEvaluated(false);
        return focusAt(0);
      case "back": {
        const el = input.current;
        const s = el?.selectionStart ?? expr.length;
        const e = el?.selectionEnd ?? expr.length;
        if (s !== e) {
          setExpr(expr.slice(0, s) + expr.slice(e));
          return focusAt(s);
        }
        if (s === 0) return;
        // Delete whole function names like "sin(" in one press.
        const m = expr.slice(0, s).match(/(asin|acos|atan|sin|cos|tan|ln|log|sqrt|√|mod )\(?$|.$/);
        const cut = m ? m[0].length : 1;
        setExpr(expr.slice(0, s - cut) + expr.slice(s));
        setJustEvaluated(false);
        return focusAt(s - cut);
      }
      case "neg":
        setExpr((x) => (x.startsWith("-(") && x.endsWith(")") ? x.slice(2, -1) : x ? `-(${x})` : "-"));
        setJustEvaluated(false);
        return focusAt(expr.length + 3);
      case "inv":
        return setInv((x) => !x);
      case "ans":
        return insert("Ans");
    }
  };

  const currentValue = () => {
    try {
      return evaluate(expr || "0", { angle, ans, memory });
    } catch {
      return NaN;
    }
  };

  const memBtn = "rounded-md border-2 border-ink bg-white px-2 py-1 font-mono text-[11px] font-bold text-ink hover:bg-butter-soft disabled:opacity-40";

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
      <div className="min-w-0 space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            value={angle}
            onChange={setAngle}
            size="sm"
            options={[
              { value: "deg", label: "DEG" },
              { value: "rad", label: "RAD" },
              { value: "grad", label: "GRAD" },
            ]}
          />
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t("Memory")}>
            <button type="button" className={memBtn} onClick={() => setMemory(0)} disabled={memory === 0} aria-label={t("Memory clear")}>
              MC
            </button>
            <button type="button" className={memBtn} onClick={() => insert("M")} aria-label={t("Memory recall")}>
              MR
            </button>
            <button type="button" className={memBtn} onClick={() => Number.isFinite(currentValue()) && setMemory((m) => m + currentValue())} aria-label={t("Add to memory")}>
              M+
            </button>
            <button type="button" className={memBtn} onClick={() => Number.isFinite(currentValue()) && setMemory((m) => m - currentValue())} aria-label={t("Subtract from memory")}>
              M−
            </button>
            <span className="ml-1 font-mono text-[11px] text-ink-muted" aria-live="polite">
              M = {formatResult(memory)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border-2 border-ink bg-cream p-3">
          <label htmlFor="sci-expr" className="sr-only">
            {t("Expression")}
          </label>
          <input
            id="sci-expr"
            ref={input}
            value={expr}
            autoComplete="off"
            spellCheck={false}
            placeholder={t("Type or tap, e.g. 2sin(30) + √16")}
            onChange={(e) => {
              setExpr(e.target.value);
              setError(null);
              setJustEvaluated(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || (e.key === "=" && !e.shiftKey)) {
                e.preventDefault();
                run();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setExpr("");
                setError(null);
              }
            }}
            className="w-full bg-transparent text-right font-mono text-xl text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <div className="mt-1 flex min-h-[2.4rem] items-center justify-end gap-2">
            {error ? (
              <p className="text-right text-sm font-semibold text-coral" role="alert">
                {error}
              </p>
            ) : (
              <p className="break-all text-right font-display text-3xl font-extrabold tracking-tight text-ink" aria-live="polite">
                {justEvaluated ? "" : preview !== null ? <span className="text-ink-muted">= {preview}</span> : null}
                {justEvaluated ? `= ${expr}` : null}
              </p>
            )}
            {(justEvaluated || preview) && !error && <CopyButton text={justEvaluated ? expr : (preview ?? "")} size="icon" label={msg("Copy result")} />}
          </div>
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {KEYS.map((k) => {
            const label = inv && k.inv ? k.inv.label : k.label;
            return (
              <button
                key={k.label}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => press(k)}
                aria-label={k.aria ? t(k.aria) : label}
                aria-pressed={k.action === "inv" ? inv : undefined}
                className={cn(
                  "h-11 rounded-lg border-2 border-ink font-mono text-[15px] font-bold text-ink shadow-chunky-sm transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:h-12",
                  TONE[k.tone ?? "num"],
                  k.tone === "num" && "text-lg",
                  k.action === "inv" && inv && "bg-ink text-white"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-muted">
          {t("Keyboard: type the expression, Enter = equals, Esc = clear. Also understands ^, *, /, nCr(n,r), nPr(n,r), log(x, base), root(x, n), abs(), |x|, asin(), sinh(), Ans and M.")}
        </p>
      </div>

      <Panel
        title={
          <span className="inline-flex items-center gap-1.5">
            <History size={13} /> {t("History")}
          </span>
        }
        actions={
          history.length > 0 ? (
            <button type="button" onClick={() => saveHistory([])} aria-label={t("Clear history")} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
              <Trash2 size={14} />
            </button>
          ) : undefined
        }
        bodyClassName="p-0"
      >
        {history.length === 0 ? (
          <p className="p-3 text-xs text-ink-muted">{t("Calculations you finish with = appear here. Tap one to reuse it. History stays on this device only.")}</p>
        ) : (
          <ul className="kp-scroll max-h-[46vh] divide-y divide-ink/10 overflow-auto">
            {history.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    setExpr(h.expr);
                    setJustEvaluated(false);
                    focusAt(h.expr.length);
                  }}
                  className="block w-full px-3 py-2 text-right hover:bg-butter-soft"
                >
                  <span className="block truncate font-mono text-xs text-ink-muted">{h.expr}</span>
                  <span className="block truncate font-mono text-base font-bold text-ink">= {h.result}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t-2 border-ink bg-cream px-3 py-2 text-[11px] text-ink-soft">
          <Delete size={12} className="mr-1 inline" aria-hidden="true" />
          {t("⌫ removes whole function names. Constants: π, e, phi, tau.")}
        </div>
      </Panel>
    </div>
  );
}
