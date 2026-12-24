"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { codePoints, formatCodePoints, parseCodePoints, type BareNumbers, type CodePointFormat } from "./codepoint-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Mode = "to-points" | "to-text";
type Sep = "space" | "comma" | "newline";
const SEPS: Record<Sep, string> = { space: " ", comma: ", ", newline: "\n" };
const TABLE_LIMIT = 500;

/** Control characters and spaces are shown as symbols so the table row isn't blank. */
const visible = (ch: string) => {
  const cp = ch.codePointAt(0)!;
  if (cp < 0x20) return String.fromCharCode(0x2400 + cp);
  if (cp === 0x7f) return "\u2421";
  if (/\s/u.test(ch)) return "\u2423";
  return ch;
};

/** Text ⇄ Unicode code points (U+ notation, hex, decimal) with UTF-8/UTF-16 per character. */
export default function CodePointConverter({ mode: initialMode = "to-points" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>(initialMode === "to-text" ? "to-text" : "to-points");
  const [format, setFormat] = useState<CodePointFormat>("uplus");
  const [sep, setSep] = useState<Sep>("space");
  const [bare, setBare] = useState<BareNumbers>("dec");
  const [source, setSource] = useState("");

  const transform = useCallback(
    (input: string) => {
      if (mode === "to-text") {
        let output: string;
        try {
          output = parseCodePoints(input, bare);
        } catch (e) {
          throw new Error(errorText(e, t));
        }
        return { output, note: t("{count} characters.", { count: Array.from(output).length.toLocaleString() }) };
      }
      setSource(input);
      const lone = codePoints(input).filter((c) => c.lone).length;
      return {
        output: formatCodePoints(input, format, SEPS[sep]),
        warning: lone ? (lone > 1 ? t("{count} unpaired surrogates in the input. They are shown, but are not valid characters.", { count: lone }) : t("{count} unpaired surrogate in the input. They are shown, but are not valid characters.", { count: lone })) : undefined,
      };
    },
    [mode, format, sep, bare, t]
  );

  // In to-points mode the output pane shows the list followed by a per-character table of the current input.
  const renderOutput = (output: string) => (
    <div className="space-y-3">
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-ink">{output}</pre>
      {mode === "to-points" && source && <PointsTable text={source} />}
    </div>
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={mode === "to-points" ? "Aé€😀👍🏽" : "U+0048 U+0065 U+006C U+006C U+006F U+0020 U+1F30D"}
      inputLabel={mode === "to-points" ? msg("Text") : msg("Code points")}
      outputLabel={mode === "to-points" ? msg("Code points") : msg("Text")}
      inputPlaceholder={mode === "to-points" ? msg("Type or paste any text") : msg("U+0041 U+1F600, 0x41 0x1F600, or 65 128512")}
      outputFileName={mode === "to-points" ? "code-points.txt" : "text.txt"}
      swappable
      renderOutput={renderOutput}
      options={
        <>
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "to-points", label: msg("Text → code points") },
              { value: "to-text", label: msg("Code points → text") },
            ]}
          />
          {mode === "to-points" ? (
            <>
              <SegmentedControl
                label={msg("Format")}
                size="sm"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "uplus", label: "U+1F600" },
                  { value: "hex", label: "0x1F600" },
                  { value: "dec", label: "128512" },
                ]}
              />
              <SegmentedControl
                label={msg("Separator")}
                size="sm"
                value={sep}
                onChange={setSep}
                options={[
                  { value: "space", label: msg("Space") },
                  { value: "comma", label: msg("Comma") },
                  { value: "newline", label: msg("New line") },
                ]}
              />
            </>
          ) : (
            <SegmentedControl
              label={msg("Bare numbers are")}
              size="sm"
              value={bare}
              onChange={setBare}
              options={[
                { value: "dec", label: msg("Decimal") },
                { value: "hex", label: msg("Hex") },
              ]}
            />
          )}
        </>
      }
    />
  );
}

function PointsTable({ text }: { text: string }) {
  const t = useT();
  const all = codePoints(text);
  const rows = all.slice(0, TABLE_LIMIT);
  return (
    <div className="overflow-x-auto rounded-lg border-2 border-ink">
      <table className="w-full border-collapse text-left text-[12px]">
        <caption className="sr-only">{t("Code point, UTF-8 and UTF-16 of each character")}</caption>
        <thead className="bg-butter-soft">
          <tr>
            {[t("Char"), t("Code point"), t("Decimal"), "UTF-8", "UTF-16"].map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2 py-1.5 font-display text-[10.5px] font-bold uppercase tracking-wide text-ink">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-ink/10 odd:bg-white even:bg-cream/60">
              <td className="px-2 py-1 text-[15px] text-ink">{r.lone ? "\uFFFD" : visible(r.char)}</td>
              <td className="whitespace-nowrap px-2 py-1 font-mono font-bold text-ink">{r.uplus}</td>
              <td className="px-2 py-1 font-mono text-ink-soft">{r.cp}</td>
              <td className="whitespace-nowrap px-2 py-1 font-mono text-ink-soft">{r.utf8}</td>
              <td className="whitespace-nowrap px-2 py-1 font-mono text-ink-soft">{r.utf16}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {all.length > TABLE_LIMIT && (
        <p className="border-t-2 border-ink bg-cream px-2 py-1 text-[11px] text-ink-muted">
          {t("Table shows the first {shown} of {total} characters; the list above has all of them.", { shown: TABLE_LIMIT.toLocaleString(), total: all.length.toLocaleString() })}
        </p>
      )}
    </div>
  );
}
