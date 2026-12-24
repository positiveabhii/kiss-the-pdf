"use client";

import { useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { ALL_FLAGS, FLAG_INFO, supportsFlag, type MatchInfo, type RegexFlag } from "./regex-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Shared pieces for the regex tools: pattern bar with flag toggles and a highlighting textarea. */

const FLAG_SUPPORT: Record<string, boolean> = {};
function flagSupported(f: string): boolean {
  if (typeof window === "undefined") return f !== "v";
  if (!(f in FLAG_SUPPORT)) FLAG_SUPPORT[f] = supportsFlag(f);
  return FLAG_SUPPORT[f];
}

export function toggleFlag(flags: string, f: RegexFlag): string {
  if (flags.includes(f)) return flags.replace(f, "");
  let next = flags + f;
  if (f === "u") next = next.replace("v", "");
  if (f === "v") next = next.replace("u", "");
  return ALL_FLAGS.filter((x) => next.includes(x)).join("");
}

/** `/pattern/flags` input. Pasting a whole regex literal fills both parts. */
export function PatternInput({
  id,
  pattern,
  flags,
  onPattern,
  onFlags,
  onLiteral,
  invalid,
  placeholder = msg("e.g. \\b\\w+@\\w+\\.\\w+\\b"),
  allowedFlags = ALL_FLAGS,
}: {
  id: string;
  pattern: string;
  flags: string;
  onPattern: (v: string) => void;
  onFlags: (v: string) => void;
  /** Called with a pasted /pattern/flags literal; return true if handled. */
  onLiteral?: (v: string) => boolean;
  invalid?: boolean;
  placeholder?: string;
  /** Flags offered as toggles (others are managed by the tool). */
  allowedFlags?: readonly RegexFlag[];
}) {
  const t = useT();
  return (
    <div className="min-w-0 space-y-2">
      <div
        className={cn(
          "flex min-w-0 items-center rounded-lg border-2 bg-white font-mono text-[14px] focus-within:ring-2 focus-within:ring-violet focus-within:ring-offset-1",
          invalid ? "border-coral" : "border-ink"
        )}
      >
        <span className="select-none pl-3 text-ink-muted" aria-hidden="true">
          /
        </span>
        <input
          id={id}
          value={pattern}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          placeholder={t(placeholder)}
          onChange={(e) => {
            const v = e.target.value;
            if (onLiteral && v.startsWith("/") && onLiteral(v)) return;
            onPattern(v);
          }}
          aria-invalid={invalid || undefined}
          className="min-w-0 flex-1 bg-transparent px-1 py-2 text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <span className="select-none pr-3 text-ink-muted" aria-label={t("flags {flags}", { flags: flags || t("none") })}>
          /<span className="text-violet">{flags}</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Flags")}>
        {allowedFlags.map((f) => {
          const supported = flagSupported(f);
          const on = flags.includes(f);
          return (
            <button
              key={f}
              type="button"
              disabled={!supported}
              aria-pressed={on}
              title={supported ? `${t(FLAG_INFO[f].name)}: ${t(FLAG_INFO[f].help)}` : t("{flag}: not supported by this browser", { flag: t(FLAG_INFO[f].name) })}
              onClick={() => onFlags(toggleFlag(flags, f))}
              className={cn(
                "rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                on ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"
              )}
            >
              {f} <span className={cn("font-sans font-semibold", on ? "text-white/80" : "text-ink-muted")}>{t(FLAG_INFO[f].name)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const MATCH_TONES = ["bg-butter", "bg-sky"];
const GROUP_TONES = ["decoration-violet", "decoration-coral", "decoration-teal", "decoration-cobalt", "decoration-pink", "decoration-lime"];
export const GROUP_TEXT_TONES = ["text-violet", "text-coral", "text-teal", "text-cobalt", "text-pink", "text-lime"];
const MAX_HIGHLIGHTS = 3000;

type Seg = { text: string; match: number; group: number } | { empty: number };

function segments(text: string, matches: MatchInfo[]): Seg[] {
  const ms = matches.slice(0, MAX_HIGHLIGHTS);
  const cuts = new Set<number>([0, text.length]);
  for (const m of ms) {
    cuts.add(m.index);
    cuts.add(m.end);
    for (const r of m.groupRanges) if (r) cuts.add(r[0]).add(r[1]);
  }
  const points = [...cuts].filter((p) => p >= 0 && p <= text.length).sort((a, b) => a - b);
  const empties = new Map<number, number>();
  ms.forEach((m, i) => m.index === m.end && empties.set(m.index, i));
  const out: Seg[] = [];
  let mi = 0;
  for (let k = 0; k < points.length; k++) {
    const p = points[k];
    if (empties.has(p)) out.push({ empty: empties.get(p)! });
    const q = points[k + 1];
    if (q === undefined || q === p) continue;
    while (mi < ms.length && ms[mi].end <= p && !(ms[mi].index === p && ms[mi].end > p)) mi++;
    const m = ms[mi] && ms[mi].index <= p && ms[mi].end >= q ? ms[mi] : undefined;
    let group = 0;
    if (m) {
      // Innermost (shortest) group covering this piece.
      let best = Infinity;
      m.groupRanges.forEach((r, gi) => {
        if (r && r[0] <= p && r[1] >= q && r[1] - r[0] < best) {
          best = r[1] - r[0];
          group = gi;
        }
      });
    }
    out.push({ text: text.slice(p, q), match: m ? mi : -1, group });
  }
  return out;
}

/** Textarea with live match highlighting drawn underneath (text, caret and selection stay native). */
export function HighlightTextarea({
  id,
  value,
  onChange,
  matches,
  label,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  /** Matches computed for exactly `value`, or null to show plain text. */
  matches: MatchInfo[] | null;
  label: string;
  placeholder?: string;
}) {
  const backdrop = useRef<HTMLDivElement>(null);
  const segs = useMemo(() => (matches ? segments(value, matches) : null), [value, matches]);
  const shared =
    "kp-scroll absolute inset-0 m-0 overflow-y-scroll whitespace-pre-wrap p-3 font-mono text-[13px] leading-relaxed [overflow-wrap:break-word] [word-break:normal] [tab-size:4]";
  return (
    <div className="relative h-full min-h-0 bg-white">
      <div ref={backdrop} aria-hidden="true" className={cn(shared, "pointer-events-none text-ink")}>
        {segs
          ? segs.map((s, i) =>
              "empty" in s ? (
                <span key={i} className="relative inline-block h-[1.1em] w-0 align-text-bottom outline outline-2 outline-violet" />
              ) : s.match < 0 ? (
                <span key={i}>{s.text}</span>
              ) : (
                <mark
                  key={i}
                  className={cn(
                    "rounded-[2px] text-ink",
                    MATCH_TONES[s.match % 2],
                    s.group > 0 && cn("underline decoration-2 underline-offset-[3px]", GROUP_TONES[(s.group - 1) % GROUP_TONES.length])
                  )}
                >
                  {s.text}
                </mark>
              )
            )
          : value}
        {"\n "}
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={(e) => {
          if (backdrop.current) backdrop.current.scrollTop = e.currentTarget.scrollTop;
        }}
        spellCheck={false}
        aria-label={label}
        placeholder={placeholder}
        className={cn(shared, "resize-none bg-transparent text-transparent caret-ink selection:bg-violet/30 selection:text-transparent placeholder:text-ink-muted focus:outline-none")}
      />
    </div>
  );
}

/** Shows a value with visible markers for empty / undefined. */
export function MatchValue({ value, className }: { value: string | undefined; className?: string }) {
  const t = useT();
  if (value === undefined) return <span className="italic text-ink-muted">{t("not set")}</span>;
  if (value === "") return <span className="italic text-ink-muted">{t("empty")}</span>;
  return <span className={cn("whitespace-pre-wrap break-all", className)}>{value}</span>;
}
