"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { errorText } from "../ui-error";
import { bin, codesToText, hex, matchRow, oct, row, table, textToCodes, type Base, type Charset } from "./ascii-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const JSON_ESC: Record<number, string> = { 8: "\\b", 9: "\\t", 10: "\\n", 12: "\\f", 13: "\\r", 34: '\\"', 92: "\\\\" };

/** How the character is written inside a JSON (and JavaScript) string literal. */
function jsonEscape(cp: number): string {
  if (JSON_ESC[cp]) return JSON_ESC[cp];
  if (cp < 32 || (cp >= 127 && cp < 160)) return `\\u${hex(cp, 4)}`;
  return String.fromCodePoint(cp);
}

const KIND_TONE: Record<string, string> = {
  control: "text-ink-muted",
  undefined: "text-ink-muted",
  space: "text-ink-muted",
};

function Converter() {
  const t = useT();
  const [dir, setDir] = useState<"to" | "from">("to");
  const [base, setBase] = useState<Base>(10);
  const [text, setText] = useState("Hello, ASCII!");
  const [codes, setCodes] = useState("72 101 108 108 111");

  const out = useMemo(() => {
    try {
      if (dir === "to") {
        const r = textToCodes(text, base);
        return { value: r.output, warn: !r.nonAscii ? "" : r.nonAscii === 1 ? t("1 character is outside ASCII; shown as Unicode code points.") : t("{count} characters are outside ASCII; shown as Unicode code points.", { count: r.nonAscii }), error: "" };
      }
      return { value: codesToText(codes, base), warn: "", error: "" };
    } catch (e) {
      return { value: "", warn: "", error: errorText(t, e) };
    }
  }, [dir, base, text, codes, t]);

  return (
    <Panel title={msg("Text ⇄ codes")} actions={<CopyButton text={out.value} />}>
      <div className="mb-2 flex flex-wrap gap-3">
        <SegmentedControl size="sm" value={dir} onChange={setDir} options={[{ value: "to", label: msg("Text → codes") }, { value: "from", label: msg("Codes → text") }]} />
        <SegmentedControl<string>
          size="sm"
          value={String(base)}
          onChange={(v) => setBase(Number(v) as Base)}
          options={[
            { value: "10", label: msg("Dec") },
            { value: "16", label: msg("Hex") },
            { value: "8", label: msg("Oct") },
            { value: "2", label: msg("Bin") },
          ]}
        />
      </div>
      <label htmlFor="ascii-conv" className="sr-only">
        {dir === "to" ? t("Text") : t("Codes")}
      </label>
      <textarea
        id="ascii-conv"
        value={dir === "to" ? text : codes}
        onChange={(e) => (dir === "to" ? setText(e.target.value) : setCodes(e.target.value))}
        rows={2}
        spellCheck={false}
        className="kp-scroll w-full resize-none rounded-lg border-2 border-ink bg-white p-2 font-mono text-[13px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      />
      <p className="kp-scroll mt-2 max-h-20 overflow-auto break-all rounded-lg bg-cream p-2 font-mono text-[12.5px] text-ink" aria-live="polite">
        {out.value || <span className="text-ink-muted">{t("Result")}</span>}
      </p>
      {out.error && <div className="mt-2"><Notice tone="error">{out.error}</Notice></div>}
      {out.warn && <div className="mt-2"><Notice tone="warning">{out.warn}</Notice></div>}
    </Panel>
  );
}

/** ASCII table (0–127, optional 128–255) with every notation, search and a text ⇄ code converter. */
export default function AsciiTable() {
  const t = useT();
  const [extended, setExtended] = useState(false);
  const [charset, setCharset] = useState<Charset>("cp1252");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(65);

  const rows = useMemo(() => table(extended, extended ? charset : "ascii").filter((r) => matchRow(r, query)), [extended, charset, query]);
  const sel = row(selected, extended ? charset : "ascii");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search: A, 65, 0x41, &, line feed…")}
              aria-label={t("Search characters")}
              className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
            />
          </div>
          <Checkbox id="ascii-ext" label={msg("Extended 128–255")} checked={extended} onChange={setExtended} />
          {extended && <SegmentedControl size="sm" value={charset} onChange={setCharset} options={[{ value: "cp1252", label: "Windows-1252" }, { value: "latin1", label: "ISO-8859-1" }]} />}
        </div>

        <Panel title={t("{count} characters", { count: rows.length })} bodyClassName="p-0">
          <div className="kp-scroll h-[clamp(260px,calc(100dvh-330px),640px)] overflow-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-butter-soft">
                <tr>
                  {[msg("Dec"), msg("Hex"), msg("Oct"), msg("Binary"), msg("Char"), "HTML", msg("Description")].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2.5 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                      {t(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.code}
                    onClick={() => setSelected(r.code)}
                    className={cn("cursor-pointer border-b border-ink/10 font-mono", r.code === selected ? "bg-lilac-soft" : "odd:bg-white even:bg-cream/60 hover:bg-butter-soft")}
                  >
                    <td className="px-2.5 py-1 font-bold text-ink">
                      <button type="button" onClick={() => setSelected(r.code)} className="w-full text-left" aria-label={t("Show details for {code}", { code: String(r.code) })}>
                        {r.code}
                      </button>
                    </td>
                    <td className="px-2.5 py-1 text-ink">{hex(r.code)}</td>
                    <td className="px-2.5 py-1 text-ink-soft">{oct(r.code)}</td>
                    <td className="px-2.5 py-1 text-ink-soft">{bin(r.code)}</td>
                    <td className={cn("px-2.5 py-1 text-[15px] font-bold", KIND_TONE[r.kind] ?? "text-ink")}>{r.display}</td>
                    <td className="whitespace-nowrap px-2.5 py-1 text-ink-soft">{r.entities[0] ?? ""}</td>
                    <td className="whitespace-nowrap px-2.5 py-1 font-sans text-ink-soft">
                      {r.abbr && <span className="mr-1.5 font-mono font-bold text-ink">{r.abbr}</span>}
                      {r.name ?? (r.kind === "upper" ? t("Uppercase letter") : r.kind === "lower" ? t("Lowercase letter") : r.kind === "digit" ? t("Digit") : "")}
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={7} className="px-3 py-6 text-center font-sans text-sm text-ink-muted">
                      {t("Nothing matches “{query}”.", { query })}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="kp-scroll min-w-0 space-y-3 overflow-auto lg:max-h-[calc(100dvh-190px)]">
        <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-butter p-3 shadow-chunky-sm">
          <span className={cn("flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-white font-mono font-bold text-ink", sel.display.length > 1 ? "text-base" : "text-3xl")}>{sel.display || "—"}</span>
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold text-ink">
              {sel.code} · 0x{hex(sel.code)}
            </p>
            <p className="text-[12.5px] text-ink-soft">{sel.name ?? (sel.codePoint !== null ? `U+${hex(sel.codePoint, 4)}` : "")}</p>
          </div>
          {sel.char && <CopyButton text={sel.char} label={msg("Copy char")} className="ml-auto" />}
        </div>
        <StatGrid
          columns={2}
          items={[
            { label: msg("Decimal"), value: String(sel.code) },
            { label: msg("Hex"), value: `0x${hex(sel.code)}` },
            { label: msg("Octal"), value: `0${oct(sel.code)}` },
            { label: msg("Binary"), value: bin(sel.code) },
            ...(sel.codePoint !== null ? [{ label: msg("Unicode"), value: `U+${hex(sel.codePoint, 4)}` }] : []),
            ...(sel.codePoint !== null ? [{ label: msg("JSON string"), value: jsonEscape(sel.codePoint) }] : []),
            ...(sel.caret ? [{ label: msg("Caret notation"), value: sel.caret }] : []),
            ...(sel.escape ? [{ label: msg("C escape"), value: sel.escape }] : []),
            ...sel.entities.map((e, i) => ({ label: i === 0 && e.startsWith("&#") === false ? msg("HTML name") : e.startsWith("&#x") ? msg("HTML hex") : msg("HTML decimal"), value: e })),
            ...(sel.codePoint !== null && sel.codePoint >= 32 && sel.codePoint !== 127 ? [{ label: msg("URL encoded"), value: encodeURIComponent(sel.char) === sel.char ? sel.char : encodeURIComponent(sel.char) }] : []),
          ]}
        />
        {extended && (
          <p className="text-[11.5px] text-ink-muted">
            {t("Bytes 128–159 differ: ISO-8859-1 maps them to invisible C1 controls; Windows-1252 maps most of them to printable characters such as €, “ ” and –. HTML documents labelled ISO-8859-1 are decoded as Windows-1252 by browsers.")}
          </p>
        )}
        <Converter />
        <p className="text-[12px] text-ink-soft">{t("Click any row for every notation. Search accepts a character, a decimal or hex code (0x41, 41h), an entity ({entity}) or a name (escape, tab).", { entity: "&amp;" })}</p>
      </div>
    </div>
  );
}
