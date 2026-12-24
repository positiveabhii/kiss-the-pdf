"use client";

import { Fragment, useDeferredValue, useMemo, useState } from "react";
import { AlertTriangle, Eraser, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { inspect, type CodePointInfo } from "./inspect-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "Café e\u0301 ₹500 p\u0430ypal.com \u{1F468}\u200d\u{1F469}\u200d\u{1F467} \u{1F1EE}\u{1F1F3} 한글 中文 \u200b\u202e";

/** Shows what a glyph is made of, since invisible characters render as nothing. */
function glyph(c: CodePointInfo): string {
  if (c.category === "Cc" || c.category === "Cf" || c.category === "Zs" || c.category === "Zl" || c.category === "Zp" || c.category === "Cs") return "";
  if (c.category === "Mn" || c.category === "Me") return `◌${c.char}`;
  return c.char;
}

function csv(rows: CodePointInfo[][]): string {
  const head = ["grapheme", "code_point", "name", "category", "script", "utf8", "utf16", "html", "js", "flags"];
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [head.join(","), ...rows.flatMap((cps, gi) => cps.map((c) => [String(gi + 1), `U+${c.hex}`, c.name ?? "", c.category, c.script ?? "", c.utf8, c.utf16, c.html, c.js, c.flags.join("; ")].map(esc).join(",")))].join("\n");
}

/** Breaks text into grapheme clusters and code points with names, categories and encodings. */
export default function UnicodeCharacterInspector() {
  const t = useT();
  // The one flag with a value in it is matched back to its template.
  const flagText = (f: string) => {
    const look = /^Looks like Latin "(.+)"$/.exec(f);
    return look ? t("Looks like Latin \"{char}\"", { char: look[1] }) : t(f);
  };
  const [input, setInput] = useState("");
  const deferred = useDeferredValue(input);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const r = useMemo(() => (deferred ? inspect(deferred) : null), [deferred]);
  const rows = r ? (onlyFlagged ? r.graphemes.filter((g) => g.codePoints.some((c) => c.flags.length)) : r.graphemes) : [];

  return (
    <div className="grid w-full gap-3 text-left lg:h-[clamp(480px,calc(100dvh-300px),680px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]">
      <div className="flex min-h-0 flex-col gap-3">
        <Panel
          title={msg("Text")}
          bodyClassName="p-0"
          className="h-[180px] shrink-0 lg:h-auto lg:min-h-[140px] lg:flex-1"
          actions={
            <>
              <button type="button" onClick={() => setInput(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("Paste any text, emoji or a suspicious link…")}
            spellCheck={false}
            aria-label={t("Text to inspect")}
            className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[14px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <StatGrid
          items={[
            { label: msg("Graphemes"), value: (r?.totals.graphemes ?? 0).toLocaleString(), hint: msg("What a reader counts"), copy: false },
            { label: msg("Code points"), value: (r?.totals.codePoints ?? 0).toLocaleString(), hint: msg("Unicode characters"), copy: false },
            { label: msg("UTF-16 units"), value: (r?.totals.utf16 ?? 0).toLocaleString(), hint: msg("JavaScript .length"), copy: false },
            { label: msg("UTF-8 bytes"), value: (r?.totals.utf8 ?? 0).toLocaleString(), hint: msg("Size on disk / in a URL"), copy: false },
          ]}
        />
        {r && (r.flagged > 0 || r.mixedScriptWords.length > 0) && (
          <Notice tone="warning">
            {r.flagged > 0 && (
              <p>
                {r.flagged === 1 ? t("{count} character needs a second look (invisible, look-alike or control).", { count: r.flagged.toLocaleString() }) : t("{count} characters need a second look (invisible, look-alike or control).", { count: r.flagged.toLocaleString() })}
              </p>
            )}
            {r.mixedScriptWords.length > 0 && <p className="mt-1">{t("Mixed alphabets in: {words}. A common trick in phishing links.", { words: r.mixedScriptWords.join(", ") })}</p>}
          </Notice>
        )}
      </div>

      <Panel
        title={r ? t("{shown} of {total} graphemes", { shown: rows.length.toLocaleString(), total: r.totals.graphemes.toLocaleString() }) : msg("Characters")}
        bodyClassName="p-0 flex flex-col"
        className="h-[60vh] min-h-0 lg:h-auto"
        actions={
          r ? (
            <>
              <label htmlFor="uci-flagged" className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-ink">
                <input id="uci-flagged" type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} className="h-3.5 w-3.5 accent-violet" />
                {t("Flagged only")}
              </label>
              <DownloadButton data={() => csv(r.graphemes.map((g) => g.codePoints))} fileName="characters.csv" mime="text/csv;charset=utf-8" label="CSV" />
            </>
          ) : undefined
        }
      >
        {!r ? (
          <p className="p-3 text-[13px] text-ink-muted">
            {t("Each character appears here with its code point, Unicode name, category, script and UTF-8 / UTF-16 bytes. Characters that combine into one visible symbol (accents, emoji sequences, flags) are grouped together.")}
          </p>
        ) : (
          <div className="kp-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-butter-soft">
                <tr>
                  {[t("Char"), t("Code point"), t("Name / category"), "UTF-8", "UTF-16", t("Escape"), ""].map((h, i) => (
                    <th key={i} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2.5 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => (
                  <Fragment key={g.index}>
                    {g.codePoints.length > 1 && (
                      <tr className="border-t-2 border-ink/20 bg-cream/70">
                        <td className="px-2.5 py-1 text-[18px] leading-none text-ink">{g.text}</td>
                        <td colSpan={6} className="px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          {t("Grapheme #{number}: {count} code points shown as one symbol", { number: String(g.index + 1), count: g.codePoints.length })}
                        </td>
                      </tr>
                    )}
                    {g.codePoints.map((c, j) => (
                      <tr key={j} className={cn("border-b border-ink/10 align-top", c.flags.length ? "bg-coral-soft/60" : "bg-white")}>
                        <td className={cn("px-2.5 py-1.5 text-[18px] leading-none text-ink", g.codePoints.length > 1 && "pl-5")}>
                          {glyph(c) || <span className="rounded bg-ink/10 px-1 font-mono text-[10px] font-bold text-ink-soft">{c.category}</span>}
                        </td>
                        <td className="whitespace-nowrap px-2.5 py-1.5 font-mono font-bold text-ink">U+{c.hex}</td>
                        <td className="min-w-[200px] px-2.5 py-1.5">
                          <span className="block font-mono text-[11.5px] text-ink">
                            {c.name ?? <span className="text-ink-muted">{t("Name not in built-in table")}</span>}
                            {c.alias && <span className="text-ink-muted"> {t("(control alias)")}</span>}
                          </span>
                          <span className="block text-[11px] text-ink-muted">
                            {c.category} · {t(c.categoryLabel)}
                            {c.script ? ` · ${c.script}` : ""}
                          </span>
                          {c.flags.map((f) => (
                            <span key={f} className="mt-0.5 flex items-start gap-1 text-[11px] font-semibold text-ink">
                              <AlertTriangle size={11} className="mt-0.5 shrink-0" aria-hidden="true" />
                              {flagText(f)}
                            </span>
                          ))}
                        </td>
                        <td className="whitespace-nowrap px-2.5 py-1.5 font-mono text-ink">{c.utf8}</td>
                        <td className="whitespace-nowrap px-2.5 py-1.5 font-mono text-ink">{c.utf16}</td>
                        <td className="whitespace-nowrap px-2.5 py-1.5 font-mono text-[11.5px] text-ink">
                          <span className="block">{c.js}</span>
                          <span className="block text-ink-muted">{c.html}</span>
                        </td>
                        <td className="px-1 py-1">
                          <CopyButton text={c.char} size="icon" label={t("Copy {label}", { label: `U+${c.hex}` })} />
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {r.truncated && <p className="p-3 text-xs text-ink-muted">{t("Showing the first 2,000 code points. The totals cover the whole text.")}</p>}
            {rows.length === 0 && <p className="p-3 text-[13px] text-ink-muted">{t("Nothing flagged. Every character is a regular, visible one.")}</p>}
          </div>
        )}
      </Panel>
    </div>
  );
}
