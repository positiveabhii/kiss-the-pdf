"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { codePoints, formatCodePoints, parseCodePoints, type BareNumbers, type CodePointFormat } from "./codepoint-core";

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
  const [mode, setMode] = useState<Mode>(initialMode === "to-text" ? "to-text" : "to-points");
  const [format, setFormat] = useState<CodePointFormat>("uplus");
  const [sep, setSep] = useState<Sep>("space");
  const [bare, setBare] = useState<BareNumbers>("dec");
  const [source, setSource] = useState("");

  const transform = useCallback(
    (input: string) => {
      if (mode === "to-text") {
        const output = parseCodePoints(input, bare);
        return { output, note: `${Array.from(output).length.toLocaleString()} characters.` };
      }
      setSource(input);
      const lone = codePoints(input).filter((c) => c.lone).length;
      return {
        output: formatCodePoints(input, format, SEPS[sep]),
        warning: lone ? `${lone} unpaired surrogate${lone > 1 ? "s" : ""} in the input. They are shown, but are not valid characters.` : undefined,
      };
    },
    [mode, format, sep, bare]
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
      inputLabel={mode === "to-points" ? "Text" : "Code points"}
      outputLabel={mode === "to-points" ? "Code points" : "Text"}
      inputPlaceholder={mode === "to-points" ? "Type or paste any text" : "U+0041 U+1F600, 0x41 0x1F600, or 65 128512"}
      outputFileName={mode === "to-points" ? "code-points.txt" : "text.txt"}
      swappable
      renderOutput={renderOutput}
      options={
        <>
          <SegmentedControl
            label="Direction"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "to-points", label: "Text → code points" },
              { value: "to-text", label: "Code points → text" },
            ]}
          />
          {mode === "to-points" ? (
            <>
              <SegmentedControl
                label="Format"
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
                label="Separator"
                size="sm"
                value={sep}
                onChange={setSep}
                options={[
                  { value: "space", label: "Space" },
                  { value: "comma", label: "Comma" },
                  { value: "newline", label: "New line" },
                ]}
              />
            </>
          ) : (
            <SegmentedControl
              label="Bare numbers are"
              size="sm"
              value={bare}
              onChange={setBare}
              options={[
                { value: "dec", label: "Decimal" },
                { value: "hex", label: "Hex" },
              ]}
            />
          )}
        </>
      }
    />
  );
}

function PointsTable({ text }: { text: string }) {
  const all = codePoints(text);
  const rows = all.slice(0, TABLE_LIMIT);
  return (
    <div className="overflow-x-auto rounded-lg border-2 border-ink">
      <table className="w-full border-collapse text-left text-[12px]">
        <caption className="sr-only">Code point, UTF-8 and UTF-16 of each character</caption>
        <thead className="bg-butter-soft">
          <tr>
            {["Char", "Code point", "Decimal", "UTF-8", "UTF-16"].map((h) => (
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
          Table shows the first {TABLE_LIMIT.toLocaleString()} of {all.length.toLocaleString()} characters; the list above has all of them.
        </p>
      )}
    </div>
  );
}
