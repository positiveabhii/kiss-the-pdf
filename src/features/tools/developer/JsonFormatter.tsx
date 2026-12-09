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

const SAMPLE = `{"name":"KissThePDF","free":true,"tools":["merge","split","compress"],"limits":null,"stats":{"categories":14,"uploads":0}}`;

/** Beautify / minify / validate JSON with exact error locations. */
export default function JsonFormatter({ mode = "2" }: { mode?: string }) {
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
          `Valid JSON. ${diff > 0 ? `${bytes(diff)} smaller` : diff < 0 ? `${bytes(-diff)} larger` : "Same size"} than the input.`,
          report.bigNumbers.length
            ? `${report.bigNumbers.length === 1 ? "1 number is" : `${report.bigNumbers.length} numbers are`} too large for JavaScript (above 9,007,199,254,740,991) and kept exactly as written; many apps will round ${report.bigNumbers.length === 1 ? "it" : "them"}.`
            : "",
          report.duplicateKeys.length
            ? `Repeated key${report.duplicateKeys.length === 1 ? "" : "s"} ${report.duplicateKeys.slice(0, 3).map((k) => `"${k}"`).join(", ")}${report.duplicateKeys.length > 3 ? "…" : ""} kept as written; most parsers keep only the last value.`
            : "",
        ]
          .filter(Boolean)
          .join(" "),
      };
    },
    [indent, sorted]
  );

  return (
    <TextTransformTool
      key={replaced.key}
      initialInput={replaced.text}
      transform={transform}
      sample={SAMPLE}
      inputLabel="JSON"
      outputLabel={indent === "min" ? "Minified" : "Formatted"}
      inputPlaceholder='Paste JSON, e.g. {"hello":"world"}'
      outputFileName="formatted.json"
      outputMime="application/json"
      acceptFile=".json,application/json,text/plain"
      options={
        <>
          <SegmentedControl
            label="Indentation"
            size="sm"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4 spaces" },
              { value: "tab", label: "Tabs" },
              { value: "min", label: "Minify" },
            ]}
          />
          <Checkbox id="json-sort" label="Sort keys A–Z" checked={sorted} onChange={setSorted} />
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
