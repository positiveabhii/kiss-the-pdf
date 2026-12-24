"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { bytes } from "@/features/tools/kit/format";
import { type Indent } from "./json-core";
import { formatLossless } from "./json-lossless";
import { parseJsonLoc as parseJson } from "@/features/tools/data/json/validate";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { explainJsonAction, fixJsonAction } from "./json-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `{"name":"KissThePDF","free":true,"tools":["merge","split","compress"],"limits":null,"stats":{"categories":14,"uploads":0}}`;

/** Beautify / minify / validate JSON with exact error locations. */
export default function JsonFormatter({ mode = "2" }: { mode?: string }) {
  const t = useT();
  const [indent, setIndent] = useState<Indent>((["2", "4", "tab", "min"].includes(mode) ? mode : "2") as Indent);
  const [sorted, setSorted] = useState(false);
  // The shell owns the input; mirror it (and the parse error) for AI assist, and remount to replace it.
  const [current, setCurrent] = useState<{ input: string; error?: string }>({ input: "" });
  const [replaced, setReplaced] = useState<{ key: number; text: string }>({ key: 0, text: "" });

  const transform = useCallback(
    (input: string) => {
      try {
        parseJson(input); // validates and gives the line and column of any error
      } catch (e) {
        setCurrent({ input, error: e instanceof Error ? e.message : String(e) });
        throw e;
      }
      setCurrent({ input });
      // Re-indent the text itself so numbers, escapes, key order and repeated keys stay exactly as written.
      const { output, report } = formatLossless(input, indent, sorted);
      const inB = new TextEncoder().encode(input).length;
      const outB = new TextEncoder().encode(output).length;
      const diff = inB - outB;
      return {
        output,
        note: [
          diff > 0
            ? t("Valid JSON. {size} smaller than the input.", { size: bytes(diff) })
            : diff < 0
              ? t("Valid JSON. {size} larger than the input.", { size: bytes(-diff) })
              : t("Valid JSON. Same size as the input."),
          report.bigNumbers.length === 1
            ? t("1 number is too large for JavaScript (above 9,007,199,254,740,991) and kept exactly as written; many apps will round it.")
            : report.bigNumbers.length
              ? t("{count} numbers are too large for JavaScript (above 9,007,199,254,740,991) and kept exactly as written; many apps will round them.", { count: report.bigNumbers.length })
              : "",
          report.duplicateKeys.length
            ? t(report.duplicateKeys.length === 1 ? msg("Repeated key {keys} kept as written; most parsers keep only the last value.") : msg("Repeated keys {keys} kept as written; most parsers keep only the last value."), {
                keys: report.duplicateKeys.slice(0, 3).map((k) => `"${k}"`).join(", ") + (report.duplicateKeys.length > 3 ? "…" : ""),
              })
            : "",
        ]
          .filter(Boolean)
          .join(" "),
      };
    },
    [indent, sorted, t]
  );

  return (
    <TextTransformTool
      key={replaced.key}
      initialInput={replaced.text}
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={indent === "min" ? msg("Minified") : msg("Formatted")}
      inputPlaceholder={msg('Paste JSON, e.g. {"hello":"world"}')}
      outputFileName="formatted.json"
      outputMime="application/json"
      acceptFile=".json,application/json,text/plain"
      options={
        <>
          <SegmentedControl
            label={msg("Indentation")}
            size="sm"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: msg("2 spaces") },
              { value: "4", label: msg("4 spaces") },
              { value: "tab", label: msg("Tabs") },
              { value: "min", label: msg("Minify") },
            ]}
          />
          <Checkbox id="json-sort" label={msg("Sort keys A–Z")} checked={sorted} onChange={setSorted} />
          <AiAssist
            className="ml-auto"
            initialAction={current.error ? "fix" : "explain"}
            actions={[
              fixJsonAction({ input: current.input, error: current.error, apply: (text) => setReplaced((r) => ({ key: r.key + 1, text })) }),
              explainJsonAction(current.input),
            ]}
          />
        </>
      }
    />
  );
}
