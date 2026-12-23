"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { escapeJsonString, unescapeJsonString } from "./escape";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PLAIN = `{"query": "SELECT * FROM users WHERE name = 'Ada'",
  "path": "C:\\Users\\ada\\report.pdf"}
Tabs	and new lines are escaped too. Ünïcödé stays readable.`;
const ESCAPED = String.raw`{\"event\":\"signup\",\"user\":{\"name\":\"Ada\",\"tags\":[\"beta\"]},\"note\":\"line one\nline two\"}`;

/** Escape text for use inside a JSON string, or unescape a JSON string literal. */
export default function JsonEscape({ mode: initialMode = "escape" }: { mode?: string }) {
  const [mode, setMode] = useState<"escape" | "unescape">(initialMode === "unescape" ? "unescape" : "escape");
  const [quotes, setQuotes] = useState(false);
  const [ascii, setAscii] = useState(false);
  const [slashes, setSlashes] = useState(false);
  const [pretty, setPretty] = useState(true);
  const t = useT();

  const transform = useCallback(
    (input: string) => {
      if (mode === "escape") return escapeJsonString(input, { quotes, asciiOnly: ascii, slashes });
      const text = unescapeJsonString(input, t);
      if (pretty) {
        try {
          const v = JSON.parse(text);
          if (v && typeof v === "object") return { output: JSON.stringify(v, null, 2), note: msg("The unescaped text is JSON, so it was pretty-printed.") };
        } catch {
          // Not JSON: return the plain text.
        }
      }
      return text;
    },
    [mode, quotes, ascii, slashes, pretty, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={mode === "escape" ? PLAIN : ESCAPED}
      inputLabel={mode === "escape" ? msg("Text") : msg("Escaped string")}
      outputLabel={mode === "escape" ? msg("Escaped") : msg("Unescaped")}
      inputPlaceholder={mode === "escape" ? msg("Paste text or JSON to escape") : msg('Paste an escaped string, e.g. {\\"a\\":\\"b\\"}')}
      outputFileName={mode === "escape" ? "escaped.txt" : "unescaped.txt"}
      acceptFile=".json,.txt,text/plain,application/json"
      swappable
      options={
        <>
          <SegmentedControl
            label={msg("Mode")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "escape", label: msg("Escape") },
              { value: "unescape", label: msg("Unescape") },
            ]}
          />
          {mode === "escape" ? (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pb-1">
              <Checkbox id="je-quotes" label={msg("Wrap in double quotes")} checked={quotes} onChange={setQuotes} />
              <Checkbox id="je-ascii" label={msg("Escape non-ASCII as \\u")} checked={ascii} onChange={setAscii} />
              <Checkbox id="je-slash" label={msg("Escape forward slashes")} checked={slashes} onChange={setSlashes} />
            </div>
          ) : (
            <div className="pb-1">
              <Checkbox id="je-pretty" label={msg("Pretty-print if the result is JSON")} checked={pretty} onChange={setPretty} />
            </div>
          )}
        </>
      }
    />
  );
}
