"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { ESCAPE_STYLES, escapeText, unescapeText, type EscapeScope, type EscapeStyle } from "./escape-core";

type Mode = "escape" | "unescape";
type CssMode = "auto" | "on" | "off";

const SAMPLE_TEXT = "Café “quoted” — 日本語 😀 ✓";
const SAMPLE_ESCAPED = "Caf\\u00e9 \\u201cquoted\\u201d \\u2014 \\u{65E5}\\u{672C}\\u{8A9E} \\ud83d\\ude00 &#x2713; \\U0001F44B";

/** Text ⇄ Unicode escape sequences in seven language styles. */
export default function UnicodeEscapeConverter({ mode: initialMode = "escape" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode === "unescape" ? "unescape" : "escape");
  const [style, setStyle] = useState<EscapeStyle>("js");
  const [scope, setScope] = useState<EscapeScope>("non-ascii");
  const [upper, setUpper] = useState(false);
  const [css, setCss] = useState<CssMode>("auto");

  const transform = useCallback(
    (input: string) => {
      if (mode === "escape") {
        const output = escapeText(input, { style, scope, upper });
        const chars = Array.from(input).length;
        return { output, note: `${chars.toLocaleString()} characters escaped as ${ESCAPE_STYLES.find((s) => s.value === style)?.label}.` };
      }
      const r = unescapeText(input, css === "auto" ? undefined : css === "on");
      const found = Object.entries(r.counts)
        .map(([k, n]) => `${n.toLocaleString()} × ${k}`)
        .join(", ");
      return {
        output: r.text,
        note: found ? `Decoded ${found}.` : "No escape sequences found; the text is unchanged.",
        warning: r.loneSurrogates
          ? `${r.loneSurrogates} unpaired surrogate${r.loneSurrogates > 1 ? "s" : ""} (a \\uD800–\\uDFFF escape without its partner). It shows as a replacement box and is not valid Unicode text.`
          : undefined,
      };
    },
    [mode, style, scope, upper, css]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={mode === "escape" ? SAMPLE_TEXT : SAMPLE_ESCAPED}
      inputLabel={mode === "escape" ? "Text" : "Escaped text"}
      outputLabel={mode === "escape" ? "Escaped" : "Text"}
      inputPlaceholder={mode === "escape" ? "Type or paste text with accents, symbols or emoji" : "Paste \\u00e9, \\u{1F600}, &#x263A;, \\U0001F600…"}
      outputFileName={mode === "escape" ? "escaped.txt" : "unescaped.txt"}
      acceptFile=".txt,.json,.js,.ts,.py,.java,.c,.cpp,.css,.html,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label="Direction"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "escape", label: "Escape" },
              { value: "unescape", label: "Unescape" },
            ]}
          />
          {mode === "escape" ? (
            <>
              <Field label="Style" htmlFor="ue-style">
                <Select id="ue-style" value={style} onChange={setStyle} options={ESCAPE_STYLES.map((s) => ({ value: s.value, label: s.label }))} />
              </Field>
              <SegmentedControl
                label="Escape"
                size="sm"
                value={scope}
                onChange={setScope}
                options={[
                  { value: "non-ascii", label: "Non-ASCII only" },
                  { value: "all", label: "Every character" },
                ]}
              />
              <Checkbox id="ue-upper" label="Uppercase hex" checked={upper} onChange={setUpper} />
            </>
          ) : (
            <SegmentedControl
              label={"CSS escapes (\\e9)"}
              size="sm"
              value={css}
              onChange={setCss}
              options={[
                { value: "auto", label: "Auto-detect" },
                { value: "on", label: "Yes" },
                { value: "off", label: "No" },
              ]}
            />
          )}
        </>
      }
    />
  );
}
