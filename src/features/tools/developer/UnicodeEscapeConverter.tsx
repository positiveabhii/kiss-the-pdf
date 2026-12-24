"use client";

import { useCallback, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { ESCAPE_STYLES, escapeText, unescapeText, type EscapeScope, type EscapeStyle } from "./escape-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Mode = "escape" | "unescape";
type CssMode = "auto" | "on" | "off";

const SAMPLE_TEXT = "Café “quoted” — 日本語 😀 ✓";
const SAMPLE_ESCAPED = "Caf\\u00e9 \\u201cquoted\\u201d \\u2014 \\u{65E5}\\u{672C}\\u{8A9E} \\ud83d\\ude00 &#x2713; \\U0001F44B";

/** Text ⇄ Unicode escape sequences in seven language styles. */
export default function UnicodeEscapeConverter({ mode: initialMode = "escape" }: { mode?: string }) {
  const t = useT();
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
        return { output, note: t("{count} characters escaped as {style}.", { count: chars.toLocaleString(), style: t(ESCAPE_STYLES.find((s) => s.value === style)?.label ?? "") }) };
      }
      let r: ReturnType<typeof unescapeText>;
      try {
        r = unescapeText(input, css === "auto" ? undefined : css === "on");
      } catch (e) {
        throw new Error(errorText(e, t));
      }
      const found = Object.entries(r.counts)
        .map(([k, n]) => `${n.toLocaleString()} × ${k}`)
        .join(", ");
      return {
        output: r.text,
        note: found ? t("Decoded {list}.", { list: found }) : t("No escape sequences found; the text is unchanged."),
        warning: r.loneSurrogates
          ? t(r.loneSurrogates > 1 ? msg("{count} unpaired surrogates (a \\uD800–\\uDFFF escape without its partner). They show as replacement boxes and are not valid Unicode text.") : msg("{count} unpaired surrogate (a \\uD800–\\uDFFF escape without its partner). It shows as a replacement box and is not valid Unicode text."), { count: r.loneSurrogates })
          : undefined,
      };
    },
    [mode, style, scope, upper, css, t]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={mode === "escape" ? SAMPLE_TEXT : SAMPLE_ESCAPED}
      inputLabel={mode === "escape" ? msg("Text") : msg("Escaped text")}
      outputLabel={mode === "escape" ? msg("Escaped") : msg("Text")}
      inputPlaceholder={mode === "escape" ? msg("Type or paste text with accents, symbols or emoji") : msg("Paste \\u00e9, \\u{1F600}, &#x263A;, \\U0001F600…")}
      outputFileName={mode === "escape" ? "escaped.txt" : "unescaped.txt"}
      acceptFile=".txt,.json,.js,.ts,.py,.java,.c,.cpp,.css,.html,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "escape", label: msg("Escape") },
              { value: "unescape", label: msg("Unescape") },
            ]}
          />
          {mode === "escape" ? (
            <>
              <Field label={msg("Style")} htmlFor="ue-style">
                <Select id="ue-style" value={style} onChange={setStyle} options={ESCAPE_STYLES.map((s) => ({ value: s.value, label: s.label }))} />
              </Field>
              <SegmentedControl
                label={msg("Escape")}
                size="sm"
                value={scope}
                onChange={setScope}
                options={[
                  { value: "non-ascii", label: msg("Non-ASCII only") },
                  { value: "all", label: msg("Every character") },
                ]}
              />
              <Checkbox id="ue-upper" label={msg("Uppercase hex")} checked={upper} onChange={setUpper} />
            </>
          ) : (
            <SegmentedControl
              label={msg("CSS escapes (\\e9)")}
              size="sm"
              value={css}
              onChange={setCss}
              options={[
                { value: "auto", label: msg("Auto-detect") },
                { value: "on", label: msg("Yes") },
                { value: "off", label: msg("No") },
              ]}
            />
          )}
        </>
      }
    />
  );
}
